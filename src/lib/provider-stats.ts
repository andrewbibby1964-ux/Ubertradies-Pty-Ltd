import { sqlOne } from "./db";

export const MIN_PUBLIC_REVIEWS = 1;
export const MIN_RESPONSE_SAMPLES = 3;

export type ProviderPublicStats = {
  completedJobs: number;
  averageResponseHours: number | null;
  responseSampleCount: number;
};

export function publicRatingVisible(reviewCount: number): boolean {
  return reviewCount >= MIN_PUBLIC_REVIEWS;
}

export function publicResponseTimeVisible(sampleCount: number): boolean {
  return sampleCount >= MIN_RESPONSE_SAMPLES;
}

export function formatResponseHours(hours: number): string {
  if (hours < 1) return "under 1 hour";
  if (hours < 24) return `${Math.round(hours)} hours`;
  const days = hours / 24;
  return `${days < 10 ? days.toFixed(1) : Math.round(days)} days`;
}

export async function loadProviderPublicStats(tradieId: string): Promise<ProviderPublicStats> {
  const completed = await sqlOne<{ n: string }>(
    `select count(*)::text as n
     from quotes q
     join jobs j on j.id = q.job_id
     join users cu on cu.id = j.customer_id
     join tradie_profiles p on p.id = q.tradie_id
     join users tu on tu.id = p.user_id
     where q.tradie_id = $1
       and q.status = 'accepted'
       and q.is_sample = false
       and j.is_sample = false
       and j.status = 'Completed'
       and (j.completion_confirmed_at is not null or j.completion_auto_at is not null)
       and cu.is_demo = false
       and tu.is_demo = false
       and cu.email not ilike '%@ubertradies.example'
       and tu.email not ilike '%@ubertradies.example'`,
    [tradieId],
  );
  const response = await sqlOne<{ n: string; avg_hours: string | null }>(
    `select count(*)::text as n,
            avg(extract(epoch from (q.created_at - j.created_at)) / 3600.0)::text as avg_hours
     from quotes q
     join jobs j on j.id = q.job_id
     join users cu on cu.id = j.customer_id
     join tradie_profiles p on p.id = q.tradie_id
     join users tu on tu.id = p.user_id
     where q.tradie_id = $1
       and q.is_sample = false
       and j.is_sample = false
       and q.created_at >= j.created_at
       and cu.is_demo = false
       and tu.is_demo = false
       and cu.email not ilike '%@ubertradies.example'
       and tu.email not ilike '%@ubertradies.example'`,
    [tradieId],
  );
  const responseSampleCount = Number(response?.n ?? 0);
  const average = response?.avg_hours == null ? null : Number(response.avg_hours);
  return {
    completedJobs: Number(completed?.n ?? 0),
    averageResponseHours: publicResponseTimeVisible(responseSampleCount) && average != null && Number.isFinite(average)
      ? average
      : null,
    responseSampleCount,
  };
}
