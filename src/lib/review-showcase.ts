import { sql } from "./db";
import { redactPublicContactDetails } from "./public-jobs";
import { cleanText } from "./validate";

export const MIN_HOMEPAGE_REVIEWS = 3;
export const MIN_PROFILE_REVIEWS = 1;

export type ShowcaseReview = {
  id: string;
  tradieId: string;
  businessName: string;
  reviewerLabel: string;
  rating: number;
  comment: string;
  publishedAt: string;
};

export function reviewerFirstNameInitial(name: string | null | undefined): string {
  const parts = cleanText(name, 80)
    .split(" ")
    .filter(Boolean);
  if (parts.length === 0) return "Customer";
  const first = parts[0];
  const initial = parts.length > 1 ? ` ${parts[parts.length - 1][0]?.toUpperCase() ?? ""}.` : "";
  return `${first}${initial}`.trim();
}

export function showcaseVisible(count: number, minimum: number): boolean {
  return count >= minimum;
}

function mapReview(row: {
  id: string;
  tradie_id: string;
  business_name: string;
  customer_name: string;
  rating: number;
  comment: string;
  published_at: string;
}): ShowcaseReview {
  return {
    id: row.id,
    tradieId: row.tradie_id,
    businessName: cleanText(row.business_name, 80) || "Provider",
    reviewerLabel: reviewerFirstNameInitial(row.customer_name),
    rating: Number(row.rating),
    comment: redactPublicContactDetails(cleanText(row.comment, 400)),
    publishedAt: row.published_at,
  };
}

export async function listShowcaseReviews(tradieId?: string, limit = 8): Promise<ShowcaseReview[]> {
  const rows = await sql<{
    id: string;
    tradie_id: string;
    business_name: string;
    customer_name: string;
    rating: number;
    comment: string;
    published_at: string;
  }>(
    `select * from (
       select r.id, r.tradie_id, p.business_name, u.name as customer_name, r.rating, r.comment, r.created_at::text as published_at
       from reviews r
       join tradie_profiles p on p.id = r.tradie_id
       join users u on u.id = r.customer_id
       join jobs j on j.id = r.job_id
       where p.is_sample = false
         and p.listing_status = 'active'
         and u.is_demo = false
         and j.is_sample = false
         and u.email not ilike '%@ubertradies.example'
         and ($1::uuid is null or r.tradie_id = $1)
       union all
       select pr.id, pr.tradie_id, p.business_name, cu.name as customer_name, pr.rating, pr.comment, pr.published_at::text as published_at
       from job_party_reviews pr
       join tradie_profiles p on p.id = pr.tradie_id
       join users cu on cu.id = pr.customer_id
       join users tu on tu.id = pr.reviewer_user_id
       join jobs j on j.id = pr.job_id
       where pr.reviewer_role = 'customer'
         and pr.published_at is not null
         and p.is_sample = false
         and p.listing_status = 'active'
         and cu.is_demo = false
         and tu.is_demo = false
         and j.is_sample = false
         and cu.email not ilike '%@ubertradies.example'
         and tu.email not ilike '%@ubertradies.example'
         and ($1::uuid is null or pr.tradie_id = $1)
     ) published
     order by published_at desc
     limit $2`,
    [tradieId ?? null, limit],
  );
  return rows.map(mapReview).filter((row) => row.rating >= 1 && row.rating <= 5 && row.comment);
}

export async function customerCanWriteReview(userId: string, tradieId?: string): Promise<boolean> {
  const row = await sql<{ id: string }>(
    `select j.id
     from jobs j
     join quotes q on q.id = j.booked_quote_id
     where j.customer_id = $1
       and j.is_sample = false
       and j.status = 'Completed'
       and (j.completion_confirmed_at is not null or j.completion_auto_at is not null)
       and ($2::uuid is null or q.tradie_id = $2)
     limit 1`,
    [userId, tradieId ?? null],
  );
  return row.length > 0;
}
