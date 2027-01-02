import { isRegion } from "./constants";
import { customerFirstName } from "./customer-name";
import { isSpecialLocation } from "./geo";
import { contactMatchView, normalizeForMatch } from "./text-normalize";
import type { ClientProfile, Job } from "./types";

export type PublicJob = {
  id: string;
  title: string;
  trade_slug: string;
  suburb: string;
  region: string;
  country?: string | null;
  timezone?: string | null;
  work_mode?: string | null;
  currency?: string | null;
  property_kind?: "residential" | "commercial" | null;
  payment_schedule?: "full" | "stages" | null;
  description: string;
  budget_min: string | null;
  budget_max: string | null;
  urgency: "flexible" | "this_week" | "urgent";
  status: Job["status"];
  is_sample: boolean;
  created_at: string;
  quote_count?: number;
  max_quotes?: number;
};

const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+\s*@\s*[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const PHONE_PATTERN = /(?:\+?\d[\d\s().-]{7,}\d)/g;

function replaceContactMatches(display: string, pattern: RegExp): string {
  const view = contactMatchView(display);
  const matches = [...view.text.matchAll(pattern)];
  if (matches.length === 0) return display;
  let out = "";
  let cursor = 0;
  for (const match of matches) {
    const start = match.index ?? 0;
    const end = start + match[0].length;
    if (end <= start) continue;
    const displayStart = view.starts[start] ?? 0;
    const displayEnd = view.ends[end - 1] ?? display.length;
    if (displayStart < cursor) continue;
    out += display.slice(cursor, displayStart);
    out += "[contact hidden]";
    cursor = displayEnd;
  }
  return out + display.slice(cursor);
}

export function redactPublicContactDetails(value: string): string {
  const normalized = normalizeForMatch(value);
  return replaceContactMatches(replaceContactMatches(normalized, EMAIL_PATTERN), PHONE_PATTERN);
}

export function redactJobContactText<T extends Pick<Job, "title" | "description" | "region"> & { suburb?: string | null }>(
  job: T,
): T {
  return {
    ...job,
    title: redactPublicContactDetails(job.title),
    description: redactPublicContactDetails(job.description),
    region: redactPublicContactDetails(job.region),
    suburb: job.suburb ? redactPublicContactDetails(job.suburb) : job.suburb,
  };
}

/**
 * The city is free text for places that are not on our own list, so a customer can type a street address there.
 * Anything off the list that holds a number is left out. The country is still shown.
 */
function publicRegion(region: string): string {
  if (isRegion(region) || isSpecialLocation(region)) return region;
  const safe = redactPublicContactDetails(region);
  return /\d/.test(safe) ? "" : safe;
}

export function toPublicJob(job: Job): PublicJob {
  return {
    id: job.id,
    title: redactPublicContactDetails(job.title),
    trade_slug: job.trade_slug,
    suburb: "",
    region: publicRegion(job.region),
    country: job.country ?? null,
    timezone: job.timezone ?? null,
    work_mode: job.work_mode ?? null,
    currency: job.currency ?? null,
    property_kind: job.property_kind ?? null,
    payment_schedule: job.payment_schedule ?? null,
    description: redactPublicContactDetails(job.description),
    budget_min: job.budget_min,
    budget_max: job.budget_max,
    urgency: job.urgency,
    status: job.status,
    is_sample: job.is_sample,
    created_at: job.created_at,
    quote_count: job.quote_count,
    max_quotes: job.max_quotes,
  };
}

/** A job row as the people on the job may see it. The poster's network address is only kept to limit abuse. */
export function toMemberJob<T extends Partial<Job>>(job: T): T {
  const copy: T & Record<string, unknown> = { ...job };
  delete copy.posted_ip;
  return copy;
}

/** A job row for a provider. Contact details, including any typed into the job text, wait for the lead to be unlocked. */
export function toProviderJob<T extends Job>(job: T, contactUnlocked: boolean): T {
  const copy: T & Record<string, unknown> = { ...toMemberJob(job) };
  delete copy.privacy_accepted_at;
  delete copy.customer_delivery_channel;
  delete copy.quote_limit_notified_max;
  if (contactUnlocked) return copy;
  return {
    ...copy,
    title: redactPublicContactDetails(job.title),
    description: redactPublicContactDetails(job.description),
    suburb: redactPublicContactDetails(job.suburb),
    region: redactPublicContactDetails(job.region),
    customer_name: customerFirstName(job.customer_name),
    customer_email: null,
    customer_phone: null,
  };
}

/** What a provider may read about a client before unlocking one of their jobs. */
export function toLockedClientProfile(client: ClientProfile): ClientProfile {
  return {
    ...client,
    name: customerFirstName(client.name),
    suburb: client.suburb ? redactPublicContactDetails(client.suburb) : client.suburb,
    bio: redactPublicContactDetails(client.bio ?? ""),
    website_url: null,
    contact_locked: true,
  };
}

export function isPublicOpenJob(job: Pick<Job, "status" | "is_sample">): boolean {
  return (job.status === "Open" || job.status === "Quoted") && job.is_sample !== true;
}

export function publicJobOmitsPrivateFields(job: PublicJob): boolean {
  const record = job as PublicJob & Record<string, unknown>;
  return (
    record.customer_id === undefined &&
    record.customer_name === undefined &&
    record.customer_email === undefined &&
    record.customer_phone === undefined
  );
}
