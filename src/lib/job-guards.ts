import type { sql } from "./db";
import { DEFAULT_MAX_QUOTES } from "./contact";
import type { Job } from "./types";

type QueryFn = typeof sql;

/** Thrown inside a transaction to roll it back and answer with a plain reason. */
export class JobConflictError extends Error {}

export function quoteLimitMessage(maxQuotes: number): string {
  return maxQuotes === DEFAULT_MAX_QUOTES
    ? "This job already has 3 quotes. The client can ask for more quotes if they want them."
    : `This job already has the ${maxQuotes} quotes the client asked for.`;
}

export type JobPost = {
  customerId: string;
  title: string;
  trade: string;
  suburb: string;
  region: string;
  country: string | null;
  workMode: string;
  propertyKind: string;
  paymentSchedule: string;
  description: string;
  budgetMin: number | null;
  budgetMax: number | null;
  urgency: string;
  maxQuotes: number;
  deliveryChannel: string;
  quoteInclude: unknown;
};

/**
 * Finds the same job posted moments ago, so a double click or a retry does not publish it twice.
 * Every setting the customer chose must match, so a repost with a new budget is never dropped.
 * The status is not compared, because the first copy may already be quoted or booked when a lost reply is retried.
 * Locks the customer first, so two requests at the same time are handled one after the other.
 */
export async function findJustPostedJob(query: QueryFn, input: JobPost): Promise<Job | null> {
  await query(`select id from users where id = $1 for update`, [input.customerId]);
  const rows = await query<Job>(
    `select * from jobs
     where customer_id = $1 and title = $2 and trade_slug = $3 and suburb = $4 and region = $5 and description = $6
       and country is not distinct from $7 and work_mode = $8 and property_kind = $9 and payment_schedule = $10
       and budget_min is not distinct from $11::numeric(10,2) and budget_max is not distinct from $12::numeric(10,2)
       and urgency = $13 and max_quotes = $14 and customer_delivery_channel is not distinct from $15
       and quote_include is not distinct from $16::jsonb
       and created_at > now() - interval '2 minutes'
     order by created_at desc limit 1`,
    [
      input.customerId,
      input.title,
      input.trade,
      input.suburb,
      input.region,
      input.description,
      input.country,
      input.workMode,
      input.propertyKind,
      input.paymentSchedule,
      input.budgetMin,
      input.budgetMax,
      input.urgency,
      input.maxQuotes,
      input.deliveryChannel,
      JSON.stringify(input.quoteInclude),
    ],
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
