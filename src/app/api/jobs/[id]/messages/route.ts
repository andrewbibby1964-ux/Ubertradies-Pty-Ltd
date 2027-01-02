import { clientIp, rateLimit, readJson, TOO_MANY_REQUESTS, withUser } from "@/lib/api";
import { sqlOne } from "@/lib/db";
import { canAccessJob, getJob, getTradieByUserId, listMessages } from "@/lib/queries";
import { canMessageOnJob, contactVisibleForThread, redactMessageBody } from "@/lib/job-messages";
import { cleanMultiline, jsonError, jsonOk } from "@/lib/validate";
import type { Message } from "@/lib/types";

async function resolveThread(jobId: string, userId: string, role: string, tradieUserIdParam: string | null) {
  const job = await getJob(jobId);
  if (!job) return { error: jsonError("Job not found", 404) };
  const profile = role === "tradie" ? await getTradieByUserId(userId) : null;
  if (!(await canAccessJob(job, userId, role, profile?.id))) {
    return { error: jsonError("You do not have access to this job", 403) };
  }

  let tradieUserId = tradieUserIdParam;
  if (role === "tradie") {
    if (tradieUserIdParam && tradieUserIdParam !== userId) {
      return { error: jsonError("You can only open your own job thread.", 403) };
    }
    tradieUserId = userId;
  }
  if (role === "customer" && !tradieUserId) {
    return { error: jsonError("Choose a tradie thread.") };
  }
  if (!tradieUserId) return { error: jsonError("Choose a tradie thread.") };

  const access = await canMessageOnJob({
    job,
    userId,
    role,
    tradieProfileId: profile?.id,
    tradieUserId,
  });
  if (!access.ok) return { error: jsonError(access.error, access.status) };

  return { job, tradieUserId };
}

async function redactThread(jobId: string, viewerId: string, viewerRole: string, tradieUserId: string, messages: Message[]) {
  const job = await getJob(jobId);
  if (!job) return messages;
  const visible = await contactVisibleForThread({
    job,
    viewerId,
    viewerRole,
    tradieUserId,
  });
  return messages.map((message) => ({ ...message, body: redactMessageBody(message.body, visible) }));
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  return withUser(async (user) => {
    const { id } = await context.params;
    const url = new URL(request.url);
    const resolved = await resolveThread(id, user.id, user.role, url.searchParams.get("tradieUserId"));
    if ("error" in resolved && resolved.error) return resolved.error;
    const messages = await redactThread(
      id,
      user.id,
      user.role,
      resolved.tradieUserId!,
      await listMessages(id, resolved.tradieUserId!),
    );
    return jsonOk({ messages });
  });
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return withUser(async (user) => {
    const ip = clientIp(request);
    if (!(await rateLimit(`job-message:${user.id}`, 30, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (!(await rateLimit(`job-message-ip:${ip}`, 40, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    const { id } = await context.params;
    const body = await readJson(request);
    const tradieUserIdParam = typeof body?.tradieUserId === "string" ? body.tradieUserId : null;
    const resolved = await resolveThread(id, user.id, user.role, tradieUserIdParam);
    if ("error" in resolved && resolved.error) return resolved.error;
    const visible = await contactVisibleForThread({
      job: resolved.job!,
      viewerId: user.id,
      viewerRole: user.role,
      tradieUserId: resolved.tradieUserId!,
      isDemo: user.is_demo,
    });
    const text = redactMessageBody(cleanMultiline(body?.body, 2000), visible);
    if (text.length < 1) return jsonError("Message cannot be empty.");
    const recent = await sqlOne<Message>(
      `select * from messages
       where job_id = $1 and sender_id = $2 and tradie_user_id = $3 and body = $4
         and created_at > now() - interval '20 seconds'
       order by created_at desc
       limit 1`,
      [id, user.id, resolved.tradieUserId, text],
    );
    if (recent) return jsonOk({ message: recent, duplicate: true });
    const message = await sqlOne<Message>(
      `insert into messages (job_id, sender_id, tradie_user_id, body)
       values ($1,$2,$3,$4) returning *`,
      [id, user.id, resolved.tradieUserId, text],
    );
    return jsonOk({ message }, 201);
  });
}
