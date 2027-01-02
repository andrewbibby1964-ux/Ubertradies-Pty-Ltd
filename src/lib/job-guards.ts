import type { sql } from "./db";
import { DEFAULT_MAX_QUOTES, MAX_QUOTE_LIMIT } from "./contact";
import type { Job } from "./types";

type QueryFn = typeof sql;

/** Thrown inside a transaction to roll it back and answer with a plain reason. */
export class JobConflictError extends Error {}

export function quoteLimitMessage(maxQuotes: number): string {
  if (maxQuotes >= MAX_QUOTE_LIMIT) {
    return `This job already has the maximum of ${MAX_QUOTE_LIMIT} quotes.`;
  }
  return maxQuotes === DEFAULT_MAX_QUOTES
    ? "This job already has 3 quotes. The client can ask for more quotes if they want them."
    : `This job already has the ${maxQuotes} quotes the client asked for. The client can ask for more quotes if they want them.`;
}

/**
 * Finds the job an earlier try of this same submission already created, so a double click or a retry after a lost
 * reply does not publish it twice. The post form makes the id and reuses it until the customer changes the job.
 * Locks the customer first, so two requests at the same time are handled one after the other.
 */
export async function findSubmittedJob(
  query: QueryFn,
  input: { customerId: string; submissionId: string | null },
): Promise<Job | null> {
  if (!input.submissionId) return null;
  await query(`select id from users where id = $1 for update`, [input.customerId]);
  const rows = await query<Job>(`select * from jobs where id = $1 and customer_id = $2`, [
    input.submissionId,
    input.customerId,
  ]);
  return rows[0] ?? null;
}

/** Returns a matching job posted by this customer in the last 10 minutes when the client omitted a submission id. */
export async function findRecentDuplicateJob(
  query: QueryFn,
  input: { customerId: string; title: string; description: string; trade: string },
): Promise<Job | null> {
  await query(`select id from users where id = $1 for update`, [input.customerId]);
  const rows = await query<Job>(
    `select * from jobs
     where customer_id = $1 and title = $2 and description = $3 and trade_slug = $4
       and created_at > now() - interval '10 minutes'
     order by created_at desc
     limit 1`,
    [input.customerId, input.title, input.description, input.trade],
  );
  return rows[0] ?? null;
}

/** Locks the job, then checks that this tradie can still quote on it. Throws before any credit is spent. */
export async function assertJobAcceptsQuote(query: QueryFn, input: { jobId: string; tradieId: string }): Promise<void> {
  const job = (
    await query<{ status: string; max_quotes: number | null }>(
      `select status, max_quotes from jobs where id = $1 for update`,
      [input.jobId],
    )
  )[0];
  if (!job || (job.status !== "Open" && job.status !== "Quoted")) {
    throw new JobConflictError("This job is no longer accepting quotes.");
  }
  const quotes = await query<{ tradie_id: string }>(`select tradie_id from quotes where job_id = $1`, [input.jobId]);
  if (quotes.some((quote) => quote.tradie_id === input.tradieId)) {
    throw new JobConflictError("You have already quoted on this job.");
  }
  const maxQuotes = job.max_quotes ?? DEFAULT_MAX_QUOTES;
  if (quotes.length >= maxQuotes) throw new JobConflictError(quoteLimitMessage(maxQuotes));
}

/** Locks the job, then checks that it is not booked and that the quote is still on offer. */
export async function assertQuoteCanBeAccepted(
  query: QueryFn,
  input: { jobId: string; quoteId: string },
): Promise<void> {
  const job = (await query<{ status: string }>(`select status from jobs where id = $1 for update`, [input.jobId]))[0];
  if (!job || (job.status !== "Open" && job.status !== "Quoted")) {
    throw new JobConflictError("This job is already booked.");
  }
  const quote = (
    await query<{ status: string }>(`select status from quotes where id = $1 and job_id = $2`, [
      input.quoteId,
      input.jobId,
    ])
  )[0];
  if (quote?.status !== "submitted") throw new JobConflictError("This quote is no longer available.");
}
