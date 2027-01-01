import { isRegion, tradeName } from "./constants";
import { sql } from "./db";
import { redactPublicContactDetails } from "./public-jobs";
import { NOT_A_TEST_PROFILE } from "./queries";
import { cleanBusinessName, cleanText } from "./validate";

export type LiveActivityBusiness = {
  id: string;
  businessName: string;
  region: string;
};

/* No job title: customers type it freely, so it can hold a name or street address. */
export type LiveActivityJob = {
  id: string;
  tradeName: string;
  location: string;
};

export type LiveActivityReview = {
  id: string;
  tradieId: string;
  businessName: string;
  rating: number;
  comment: string;
};

export type LiveActivityFeed = {
  businesses: LiveActivityBusiness[];
  openJobs: LiveActivityJob[];
  completedJobs: LiveActivityJob[];
  reviews: LiveActivityReview[];
};

const LIVE_USER = `
  u.is_demo = false
  and u.email not ilike '%@ubertradies.example'
`;

/* Redact before shortening: a cut through an email or phone number stops it being recognised. */
function publicText(value: unknown, max: number): string {
  return cleanText(redactPublicContactDetails(cleanText(value, Infinity)), max);
}

/* Regions are free text too, so show only the ones on our own list: anything else could be a street address. */
export function suburbLevelLocation(_suburb?: string | null, region?: string | null): string {
  const name = cleanText(region, 80);
  return isRegion(name) ? name : "";
}

export function liveActivityHasItems(feed: LiveActivityFeed): boolean {
  return (
    feed.businesses.length > 0 ||
    feed.openJobs.length > 0 ||
    feed.completedJobs.length > 0 ||
    feed.reviews.length > 0
  );
}

export function publicReviewComment(comment: string): string {
  return publicText(comment, 180);
}

export async function loadLiveActivityFeed(limit = 5): Promise<LiveActivityFeed> {
  const cap = Math.min(Math.max(limit, 1), 8);
  const [businesses, openJobs, completedJobs, reviews] = await Promise.all([
    sql<{ id: string; business_name: string; region: string | null }>(
      `select p.id, p.business_name,
              (select a.region from tradie_service_areas a where a.tradie_id = p.id order by a.region limit 1) as region
       from tradie_profiles p
       join users u on u.id = p.user_id
       where p.is_sample = false
         and p.listing_status = 'active'
         and p.business_name <> ''
         and ${NOT_A_TEST_PROFILE}
         and ${LIVE_USER}
       order by p.created_at desc
       limit $1`,
      [cap],
    ),
    sql<{ id: string; trade_slug: string; region: string }>(
      `select j.id, j.trade_slug, j.region
       from jobs j
       join users u on u.id = j.customer_id
       where j.is_sample = false
         and j.status in ('Open', 'Quoted')
         and ${LIVE_USER}
       order by j.created_at desc
       limit $1`,
      [cap],
    ),
    sql<{ id: string; trade_slug: string; region: string }>(
      `select j.id, j.trade_slug, j.region
       from jobs j
       join users u on u.id = j.customer_id
       where j.is_sample = false
         and j.status = 'Completed'
         and (j.completion_confirmed_at is not null or j.completion_auto_at is not null)
         and ${LIVE_USER}
       order by coalesce(j.completion_confirmed_at, j.completion_auto_at, j.updated_at) desc
       limit $1`,
      [cap],
    ),
    sql<{ id: string; tradie_id: string; business_name: string; rating: number; comment: string }>(
      `select * from (
         select r.id, r.tradie_id, p.business_name, r.rating, r.comment, r.created_at
         from reviews r
         join tradie_profiles p on p.id = r.tradie_id
         join users u on u.id = p.user_id
         join users cu on cu.id = r.customer_id
         join jobs j on j.id = r.job_id
         where p.is_sample = false
           and p.listing_status = 'active'
           and ${NOT_A_TEST_PROFILE}
           and ${LIVE_USER}
           and cu.is_demo = false
           and j.is_sample = false
           and cu.email not ilike '%@ubertradies.example'
         union all
         select pr.id, pr.tradie_id, p.business_name, pr.rating, pr.comment, pr.created_at
         from job_party_reviews pr
         join tradie_profiles p on p.id = pr.tradie_id
         join users u on u.id = p.user_id
         join users cu on cu.id = pr.customer_id
         join users tu on tu.id = pr.reviewer_user_id
         join jobs j on j.id = pr.job_id
         where pr.reviewer_role = 'customer'
           and pr.published_at is not null
           and p.is_sample = false
           and p.listing_status = 'active'
           and ${NOT_A_TEST_PROFILE}
           and ${LIVE_USER}
           and cu.is_demo = false
           and tu.is_demo = false
           and j.is_sample = false
           and cu.email not ilike '%@ubertradies.example'
           and tu.email not ilike '%@ubertradies.example'
       ) live_reviews
       order by created_at desc
       limit $1`,
      [cap],
    ),
  ]);

  return {
    businesses: businesses.map((row) => ({
      id: row.id,
      businessName: cleanBusinessName(row.business_name, 80) || "Provider",
      region: suburbLevelLocation(null, row.region),
    })),
    openJobs: openJobs.map((row) => ({
      id: row.id,
      tradeName: tradeName(row.trade_slug),
      location: suburbLevelLocation(null, row.region),
    })),
    completedJobs: completedJobs.map((row) => ({
      id: row.id,
      tradeName: tradeName(row.trade_slug),
      location: suburbLevelLocation(null, row.region),
    })),
    reviews: reviews
      .map((row) => ({
        id: row.id,
        tradieId: row.tradie_id,
        businessName: cleanBusinessName(row.business_name, 80) || "Provider",
        rating: Number(row.rating),
        comment: publicReviewComment(row.comment || ""),
      }))
      .filter((row) => row.rating >= 1 && row.rating <= 5),
  };
}
