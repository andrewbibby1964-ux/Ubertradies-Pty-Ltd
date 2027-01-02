import { hasLeadUnlock, hasPaidCreditPack } from "./credit-ledger";
import { sqlOne } from "./db";
import { redactPublicContactDetails } from "./public-jobs";
import type { Job } from "./types";

export async function tradieHasQuotedJob(jobId: string, tradieProfileId: string): Promise<boolean> {
  const row = await sqlOne<{ id: string }>(`select id from quotes where job_id = $1 and tradie_id = $2`, [
    jobId,
    tradieProfileId,
  ]);
  return Boolean(row);
}

export async function canMessageOnJob(input: {
  job: Job;
  userId: string;
  role: string;
  tradieProfileId?: string | null;
  tradieUserId: string;
}): Promise<{ ok: true } | { ok: false; error: string; status: number }> {
  if (input.role === "admin") return { ok: true };
  if (input.job.customer_id === input.userId) {
    const quoted = await sqlOne(
      `select q.id from quotes q
       join tradie_profiles p on p.id = q.tradie_id
       where q.job_id = $1 and p.user_id = $2`,
      [input.job.id, input.tradieUserId],
    );
    if (!quoted) {
      return { ok: false, error: "You can message tradies who have quoted on this job.", status: 403 };
    }
    return { ok: true };
  }
  if (input.role !== "tradie" || !input.tradieProfileId) {
    return { ok: false, error: "You do not have access to this job", status: 403 };
  }
  if (input.tradieUserId !== input.userId) {
    return { ok: false, error: "You can only open your own job thread.", status: 403 };
  }
  const quoted = await tradieHasQuotedJob(input.job.id, input.tradieProfileId);
  if (!quoted) {
    return {
      ok: false,
      error: "Quote on this job before messaging the customer. Messaging does not replace unlocking a lead.",
      status: 403,
    };
  }
  return { ok: true };
}

export async function contactVisibleForThread(input: {
  job: Job;
  viewerId: string;
  viewerRole: string;
  tradieUserId: string;
  isDemo?: boolean;
}): Promise<boolean> {
  if (input.isDemo || input.viewerRole === "admin") return true;
  if (input.job.customer_id === input.viewerId) {
    return true;
  }
  if (await hasLeadUnlock(input.job.id, input.viewerId)) return true;
  if (await hasPaidCreditPack(input.viewerId)) return true;
  const booked =
    input.job.status === "Booked" || input.job.status === "In Progress" || input.job.status === "Completed";
  if (!booked || !input.job.booked_quote_id) return false;
  const winner = await sqlOne<{ user_id: string }>(
    `select p.user_id
     from quotes q
     join tradie_profiles p on p.id = q.tradie_id
     where q.id = $1`,
    [input.job.booked_quote_id],
  );
  return winner?.user_id === input.viewerId;
}

export function redactMessageBody(body: string, contactVisible: boolean): string {
  return contactVisible ? body : redactPublicContactDetails(body);
}
