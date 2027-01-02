import { sql, sqlOne } from "./db";
import { usersAreLinked } from "./account-links";
import { maybeAwardTradieReferral } from "./invite-referrals";
import type { Job } from "./types";

export const COMPLETION_CONFIRM_TIMEOUT_MS = 7 * 24 * 60 * 60 * 1000;

export function completionIsAwardable(job: Pick<Job, "status" | "completion_confirmed_at" | "completion_auto_at" | "is_sample">): boolean {
  if (job.is_sample || job.status !== "Completed") return false;
  return Boolean(job.completion_confirmed_at || job.completion_auto_at);
}

async function bookedTradieUserId(job: Job): Promise<string | null> {
  if (!job.booked_quote_id) return null;
  const booked = await sqlOne<{ user_id: string }>(
    `select p.user_id from quotes q join tradie_profiles p on p.id = q.tradie_id where q.id = $1`,
    [job.booked_quote_id],
  );
  return booked?.user_id ?? null;
}

export async function jobPartiesAreLinked(job: Job): Promise<boolean> {
  const tradieUserId = await bookedTradieUserId(job);
  if (!tradieUserId) return false;
  return usersAreLinked(job.customer_id, tradieUserId);
}

async function awardIfEligible(job: Job): Promise<void> {
  if (!completionIsAwardable(job) || !job.booked_quote_id) return;
  if (await jobPartiesAreLinked(job)) return;
  const tradieUserId = await bookedTradieUserId(job);
  if (tradieUserId) await maybeAwardTradieReferral(tradieUserId).catch(() => false);
}

export async function requestJobCompletion(job: Job, tradieUserId: string): Promise<Job | null> {
  if (job.status !== "In Progress" || job.completion_disputed_at) return null;
  if (job.completion_requested_at) return job;
  return sqlOne<Job>(
    `update jobs
     set completion_requested_at = coalesce(completion_requested_at, now()),
         completion_requested_by = coalesce(completion_requested_by, $2),
         updated_at = now()
     where id = $1
       and status = 'In Progress'
       and completion_disputed_at is null
     returning *`,
    [job.id, tradieUserId],
  );
}

export async function confirmJobCompletion(job: Job): Promise<Job | null> {
  if (job.status !== "In Progress" || !job.completion_requested_at || job.completion_disputed_at) return null;
  if (await jobPartiesAreLinked(job)) return null;
  const updated = await sqlOne<Job>(
    `update jobs
     set status = 'Completed',
         completion_confirmed_at = now(),
         completion_disputed_at = null,
         completed_at = coalesce(completed_at, now()),
         updated_at = now()
     where id = $1
       and status = 'In Progress'
       and completion_requested_at is not null
       and completion_disputed_at is null
     returning *`,
    [job.id],
  );
  if (updated) await awardIfEligible(updated);
  return updated;
}

export async function disputeJobCompletion(job: Job): Promise<Job | null> {
  if (job.status !== "In Progress" || !job.completion_requested_at) return null;
  return sqlOne<Job>(
    `update jobs
     set completion_disputed_at = now(),
         completion_requested_at = null,
         completion_requested_by = null,
         updated_at = now()
     where id = $1 and status = 'In Progress'
     returning *`,
    [job.id],
  );
}

export async function finalizeTimedOutCompletion(job: Job): Promise<Job> {
  if (job.status !== "In Progress" || !job.completion_requested_at || job.completion_disputed_at) return job;
  const requestedAt = new Date(job.completion_requested_at).getTime();
  if (!Number.isFinite(requestedAt) || Date.now() - requestedAt < COMPLETION_CONFIRM_TIMEOUT_MS) return job;
  if (await jobPartiesAreLinked(job)) return job;
  const updated = await sqlOne<Job>(
    `update jobs
     set status = 'Completed',
         completion_auto_at = now(),
         completed_at = coalesce(completed_at, now()),
         updated_at = now()
     where id = $1
       and status = 'In Progress'
       and completion_requested_at is not null
       and completion_disputed_at is null
       and completion_requested_at <= now() - interval '7 days'
     returning *`,
    [job.id],
  );
  if (!updated) return job;
  await awardIfEligible(updated);
  return updated;
}

export async function finalizeTimedOutCompletionsForUser(userId: string): Promise<void> {
  const due = await sql<Job>(
    `select * from jobs
     where (customer_id = $1 or booked_quote_id in (
       select q.id from quotes q join tradie_profiles p on p.id = q.tradie_id where p.user_id = $1
     ))
       and status = 'In Progress'
       and completion_requested_at is not null
       and completion_disputed_at is null
       and completion_requested_at <= now() - interval '7 days'`,
    [userId],
  );
  for (const job of due) {
    await finalizeTimedOutCompletion(job);
  }
}
