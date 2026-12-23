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

export function toPublicJob(job: Job): PublicJob {
  return {
    id: job.id,
    title: job.title,
    trade_slug: job.trade_slug,
    suburb: job.suburb,
    region: job.region,
    country: job.country ?? null,
    timezone: job.timezone ?? null,
    work_mode: job.work_mode ?? null,
    currency: job.currency ?? null,
    property_kind: job.property_kind ?? null,
    payment_schedule: job.payment_schedule ?? null,
    description: job.description,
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

export function isPublicOpenJob(job: Pick<Job, "status">): boolean {
  return job.status === "Open" || job.status === "Quoted";
}
