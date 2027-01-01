import { tradeName } from "./constants";
import { sql } from "./db";
import { redactPublicContactDetails } from "./public-jobs";
import { cleanBusinessName, cleanText } from "./validate";

export type LiveActivityBusiness = {
  id: string;
  businessName: string;
  region: string;
};

export type LiveActivityJob = {
  id: string;
  title: string;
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

const STREET_PATTERN =
  /\b\d+[a-z]?\s+[A-Za-z][A-Za-z\s]{1,40}\s(?:st|street|rd|road|ave|avenue|dr|drive|ct|court|cres|crescent|pde|parade|blvd|boulevard|hwy|highway|ln|lane|way|pl|place|tce|terrace)\b/i;

export function suburbLevelLocation(suburb?: string | null, region?: string | null): string {
  const safeRegion = cleanText(region, 80);
  const safeSuburb = cleanText(suburb, 80);
  if (!safeSuburb || STREET_PATTERN.test(safeSuburb) || redactPublicContactDetails(safeSuburb) !== safeSuburb) {
    return safeRegion;
  }
  if (!safeRegion || safeSuburb.toLowerCase() === safeRegion.toLowerCase()) return safeSuburb;
  return `${safeSuburb}, ${safeRegion}`;
}

export function liveActivityHasItems(feed: LiveActivityFeed): boolean {
  return (
    feed.businesses.length > 0 ||
    feed.openJobs.length > 0 ||
    feed.completedJobs.length > 0 ||
    feed.reviews.length > 0
  );
}

function publicJobTitle(title: string): string {
  return redactPublicContactDetails(cleanText(title, 120)) || "Job request";
}

function publicReviewComment(comment: string): string {
  return redactPublicContactDetails(cleanText(comment, 180));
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
         and ${LIVE_USER}
       order by p.created_at desc
       limit $1`,
      [cap],
    ),
    sql<{ id: string; title: string; trade_slug: string; suburb: string | null; region: string }>(
      `select j.id, j.title, j.trade_slug, j.suburb, j.region
       from jobs j
       join users u on u.id = j.customer_id
       where j.is_sample = false
         and j.status in ('Open', 'Quoted')
         and ${LIVE_USER}
       order by j.created_at desc
       limit $1`,
      [cap],
    ),
    sql<{ id: string; title: string; trade_slug: string; suburb: string | null; region: string }>(
      `select j.id, j.title, j.trade_slug, j.suburb, j.region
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
         join users cu on cu.id = r.customer_id
         join jobs j on j.id = r.job_id
         where p.is_sample = false
           and p.listing_status = 'active'
           and cu.is_demo = false
           and j.is_sample = false
           and cu.email not ilike '%@ubertradies.example'
         union all
         select pr.id, pr.tradie_id, p.business_name, pr.rating, pr.comment, pr.created_at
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
      region: cleanText(row.region, 80),
    })),
    openJobs: openJobs.map((row) => ({
      id: row.id,
      title: publicJobTitle(row.title),
      tradeName: tradeName(row.trade_slug),
      location: suburbLevelLocation(row.suburb, row.region),
    })),
    completedJobs: completedJobs.map((row) => ({
      id: row.id,
      title: publicJobTitle(row.title),
      tradeName: tradeName(row.trade_slug),
      location: suburbLevelLocation(row.suburb, row.region),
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
