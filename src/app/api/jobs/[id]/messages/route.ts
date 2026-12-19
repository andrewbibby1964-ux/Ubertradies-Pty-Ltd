import { withUser, readJson } from "@/lib/api";
import { sqlOne } from "@/lib/db";
import { canAccessJob, getJob, getTradieByUserId, listMessages } from "@/lib/queries";
import { cleanMultiline, jsonError, jsonOk } from "@/lib/validate";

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

  if (role === "customer") {
    const quoted = await sqlOne(
      `select q.id from quotes q
       join tradie_profiles p on p.id = q.tradie_id
       where q.job_id = $1 and p.user_id = $2`,
      [job.id, tradieUserId],
    );
    if (!quoted) return { error: jsonError("You can message tradies who have quoted on this job.", 403) };
  }

  return { job, tradieUserId };
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  return withUser(async (user) => {
    const { id } = await context.params;
    const url = new URL(request.url);
    const resolved = await resolveThread(id, user.id, user.role, url.searchParams.get("tradieUserId"));
    if ("error" in resolved && resolved.error) return resolved.error;
    const messages = await listMessages(id, resolved.tradieUserId!);
    return jsonOk({ messages });
  });
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return withUser(async (user) => {
    const { id } = await context.params;
    const body = await readJson(request);
    const tradieUserIdParam = typeof body?.tradieUserId === "string" ? body.tradieUserId : null;
    const resolved = await resolveThread(id, user.id, user.role, tradieUserIdParam);
    if ("error" in resolved && resolved.error) return resolved.error;
    const text = cleanMultiline(body?.body, 2000);
    if (text.length < 1) return jsonError("Message cannot be empty.");
    const message = await sqlOne(
      `insert into messages (job_id, sender_id, tradie_user_id, body)
       values ($1,$2,$3,$4) returning *`,
      [id, user.id, resolved.tradieUserId, text],
    );
    return jsonOk({ message }, 201);
  });
}
