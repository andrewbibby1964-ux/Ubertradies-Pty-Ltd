import { normalizeForMatch } from "./text-normalize";
import type { Job } from "./types";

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

export function redactPublicContactDetails(value: string): string {
  const normalized = normalizeForMatch(value);
  return normalized.replace(EMAIL_PATTERN, "[contact hidden]").replace(PHONE_PATTERN, "[contact hidden]");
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

export function toPublicJob(job: Job): PublicJob {
  return {
    id: job.id,
    title: redactPublicContactDetails(job.title),
    trade_slug: job.trade_slug,
    suburb: "",
    region: redactPublicContactDetails(job.region),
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
