import { shouldPublishReviews } from "./blind-reviews";
import { sql, sqlOne } from "./db";

export async function publishDueReviewsForJob(jobId: string): Promise<boolean> {
  const job = await sqlOne<{
    id: string;
    status: string;
    completed_at: string | null;
    is_sample: boolean;
  }>(`select id, status, completed_at::text as completed_at, is_sample from jobs where id = $1`, [jobId]);
  if (!job || job.status !== "Completed") return false;

  const rows = await sql<{ reviewer_role: string; published_at: string | null }>(
    `select reviewer_role, published_at::text as published_at from reviews where job_id = $1`,
    [jobId],
  );
  if (rows.length === 0) return false;
  if (rows.every((row) => row.published_at)) return true;

  const customerSubmitted = rows.some((row) => row.reviewer_role === "customer");
  const tradieSubmitted = rows.some((row) => row.reviewer_role === "tradie");
  if (
    !shouldPublishReviews({
      customerSubmitted,
      tradieSubmitted,
      completedAt: job.completed_at,
    })
  ) {
    return false;
  }

  await sql(`update reviews set published_at = coalesce(published_at, now()) where job_id = $1`, [jobId]);
  const tradie = await sqlOne<{ tradie_id: string }>(
    `select tradie_id from reviews where job_id = $1 limit 1`,
    [jobId],
  );
  if (tradie) await refreshTradieRating(tradie.tradie_id);
  return true;
}

const DUE_REVIEW_SQL = `
  j.status = 'Completed'
  and r.published_at is null
  and (
    (j.completed_at is not null and j.completed_at <= now() - interval '14 days')
    or (
      exists (select 1 from reviews c where c.job_id = j.id and c.reviewer_role = 'customer')
      and exists (select 1 from reviews t where t.job_id = j.id and t.reviewer_role = 'tradie')
    )
  )
`;

async function publishDueReviews(scope?: { tradieId?: string; customerId?: string }): Promise<number> {
  const params: unknown[] = [];
  const filters = [DUE_REVIEW_SQL];
  if (scope?.tradieId) {
    params.push(scope.tradieId);
    filters.push(`r.tradie_id = $${params.length}`);
  }
  if (scope?.customerId) {
    params.push(scope.customerId);
    filters.push(`r.customer_id = $${params.length}`);
  }

  const due = await sql<{ job_id: string; tradie_id: string }>(
    `select distinct r.job_id, r.tradie_id
     from reviews r
     join jobs j on j.id = r.job_id
     where ${filters.join(" and ")}`,
    params,
  );
  if (due.length === 0) return 0;

  await sql(
    `update reviews
     set published_at = coalesce(published_at, now())
     where job_id = any($1::uuid[])
       and published_at is null`,
    [due.map((row) => row.job_id)],
  );

  const tradieIds = [...new Set(due.map((row) => row.tradie_id))];
  for (const tradieId of tradieIds) {
    await refreshTradieRating(tradieId);
  }
  return due.length;
}

export async function publishAllDueReviews(): Promise<number> {
  return publishDueReviews();
}

export async function publishDueReviewsForTradie(tradieId: string): Promise<number> {
  return publishDueReviews({ tradieId });
}

export async function publishDueReviewsForCustomer(customerId: string): Promise<number> {
  return publishDueReviews({ customerId });
}

export async function refreshTradieRating(tradieId: string): Promise<void> {
  await sql(
    `update tradie_profiles set
       review_count = (
         select count(*)::int
         from reviews r
         join users u on u.id = r.customer_id
         join jobs j on j.id = r.job_id
         where r.tradie_id = $1
           and r.reviewer_role = 'customer'
           and r.published_at is not null
           and u.is_demo = false
           and j.is_sample = false
           and u.email not ilike '%@ubertradies.example'
       ),
       rating_avg = (
         select coalesce(round(avg(r.rating)::numeric, 2), 0)
         from reviews r
         join users u on u.id = r.customer_id
         join jobs j on j.id = r.job_id
         where r.tradie_id = $1
           and r.reviewer_role = 'customer'
           and r.published_at is not null
           and u.is_demo = false
           and j.is_sample = false
           and u.email not ilike '%@ubertradies.example'
       ),
       updated_at = now()
     where id = $1`,
    [tradieId],
  );
}

export function visibleReviewsForViewer(
  reviews: Array<{
    reviewer_role?: string | null;
    published_at?: string | null;
    customer_id: string;
    tradie_id: string;
  }>,
  viewer: { id: string; role: string; tradieProfileId?: string | null },
) {
  return reviews.filter((review) => {
    if (review.published_at) return true;
    if (review.reviewer_role === "customer" && review.customer_id === viewer.id) return true;
    if (review.reviewer_role === "tradie" && viewer.tradieProfileId && review.tradie_id === viewer.tradieProfileId) {
      return true;
    }
    return viewer.role === "admin";
  });
}
