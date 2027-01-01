import { DEFAULT_MAX_QUOTES, MAX_QUOTE_LIMIT, canOfferMoreQuotes, nextMaxQuotes, quoteLimitReachedNotice } from "./contact";
import { loadCustomerContact, notifyCustomer } from "./customer-delivery";
import { sql, sqlOne } from "./db";
import type { Job } from "./types";

let schemaReady: Promise<void> | null = null;

/** Apply the quote-limit schema if Vercel skipped migrate.mjs because no DB URL was present at build time. */
export async function ensureQuoteLimitSchema(): Promise<void> {
  schemaReady ??= (async () => {
    await sql(`alter table jobs add column if not exists quote_limit_notified_max integer`);
    await sql(`alter table customer_deliveries drop constraint if exists customer_deliveries_event_check`);
    await sql(
      `alter table customer_deliveries add constraint customer_deliveries_event_check
       check (event in ('job_posted', 'quote_received', 'booking_accepted', 'status_updated', 'quote_limit_reached'))`,
    );
  })().catch((error: unknown) => {
    schemaReady = null;
    throw error;
  });
  await schemaReady;
}

export async function maybeNotifyQuoteLimitReached(job: Job): Promise<boolean> {
  if (job.is_sample) return false;
  const maxQuotes = job.max_quotes ?? DEFAULT_MAX_QUOTES;
  const quoteCount = job.quote_count ?? 0;
  if (quoteCount < maxQuotes) return false;

  try {
    await ensureQuoteLimitSchema();
  } catch {
    return false;
  }

  const claimed = await sqlOne<Job>(
    `update jobs
     set quote_limit_notified_max = $2,
         updated_at = now()
     where id = $1
       and coalesce(max_quotes, $3) = $2
       and quote_limit_notified_max is distinct from $2
     returning *`,
    [job.id, maxQuotes, DEFAULT_MAX_QUOTES],
  );
  if (!claimed) return false;

  const customer = await loadCustomerContact(job.customer_id);
  if (!customer || customer.is_demo) return false;

  await notifyCustomer({
    job: { ...job, ...claimed, quote_count: quoteCount, max_quotes: maxQuotes },
    userId: job.customer_id,
    email: customer.email,
    phone: customer.phone,
    channel: claimed.customer_delivery_channel ?? job.customer_delivery_channel ?? customer.lead_delivery_channel,
    event: "quote_limit_reached",
    extra:
      maxQuotes >= MAX_QUOTE_LIMIT
        ? `${quoteLimitReachedNotice(quoteCount, maxQuotes)}. Open the job to review the quotes.`
        : `${quoteLimitReachedNotice(quoteCount, maxQuotes)}. Open the job to review the quotes or get more quotes.`,
    skipSend: false,
  });
  return true;
}

export async function raiseJobQuoteLimit(input: {
  job: Job;
  customerId: string;
}): Promise<{ job: Job } | { error: string; status: number }> {
  if (input.job.customer_id !== input.customerId) {
    return { error: "Only the customer who posted this job can ask for more quotes.", status: 403 };
  }
  const maxQuotes = input.job.max_quotes ?? DEFAULT_MAX_QUOTES;
  const quoteCount = input.job.quote_count ?? 0;
  if (!canOfferMoreQuotes({ status: input.job.status, maxQuotes, quoteCount })) {
    if (maxQuotes >= MAX_QUOTE_LIMIT) {
      return { error: `This job already allows the maximum of ${MAX_QUOTE_LIMIT} quotes.`, status: 400 };
    }
    return { error: "This job is not ready for more quotes.", status: 400 };
  }

  const nextMax = nextMaxQuotes(maxQuotes);
  const updated = await sqlOne<Job>(
    `update jobs
     set max_quotes = $2,
         allow_more_quotes = true,
         updated_at = now()
     where id = $1
       and customer_id = $3
       and status in ('Open', 'Quoted')
       and coalesce(max_quotes, $4) = $5
       and coalesce(max_quotes, $4) < $6
     returning *`,
    [input.job.id, nextMax, input.customerId, DEFAULT_MAX_QUOTES, maxQuotes, MAX_QUOTE_LIMIT],
  );
  if (!updated) return { error: "This job is not ready for more quotes.", status: 400 };
  return { job: { ...input.job, ...updated, quote_count: quoteCount } };
}
