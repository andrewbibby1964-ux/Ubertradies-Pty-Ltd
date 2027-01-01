import {
  canEditOwnReview,
  canSeeCounterpartReview,
  canSubmitReview,
  reviewIsPublished,
  reviewPublishDeadline,
  reviewWindowClosed,
  reviewsShouldPublish,
  type ReviewerRole,
} from "./blind-reviews";
import { sql, sqlOne, withTransaction } from "./db";
import { completionIsAwardable } from "./job-completion";
import type { JobReviewState, PartyReview } from "./review-types";
import type { Job, Review } from "./types";

export type { JobReviewState, PartyReview };

const LIVE_PARTY_FILTER = `
  cu.is_demo = false
  and tu.is_demo = false
  and j.is_sample = false
  and cu.email not ilike '%@ubertradies.example'
  and tu.email not ilike '%@ubertradies.example'
`;

export async function getLegacyReviewForJob(jobId: string): Promise<Review | null> {
  return sqlOne<Review>(
    `select r.*, u.name as customer_name from reviews r join users u on u.id = r.customer_id where r.job_id = $1`,
    [jobId],
  );
}

export async function listPartyReviewsForJob(jobId: string): Promise<PartyReview[]> {
  return sql<PartyReview>(
    `select r.*, u.name as reviewer_name
     from job_party_reviews r
     join users u on u.id = r.reviewer_user_id
     where r.job_id = $1
     order by r.created_at asc`,
    [jobId],
  );
}

export async function publishDueReviewsForJob(
  job: Pick<Job, "id" | "status" | "completed_at" | "updated_at" | "completion_confirmed_at" | "completion_auto_at" | "is_sample">,
): Promise<boolean> {
  if (job.status !== "Completed") return false;
  const tradieId = await withTransaction(async (query) => {
    const locked = await query<{
      id: string;
      status: string;
      completed_at: string | null;
      updated_at: string;
      completion_confirmed_at: string | null;
      completion_auto_at: string | null;
      is_sample: boolean;
    }>(
      `select id, status, completed_at::text as completed_at, updated_at::text as updated_at,
              completion_confirmed_at::text as completion_confirmed_at,
              completion_auto_at::text as completion_auto_at,
              is_sample
       from jobs where id = $1 for update`,
      [job.id],
    );
    const jobRow = locked[0];
    if (
      !jobRow ||
      jobRow.status !== "Completed" ||
      jobRow.is_sample ||
      !(jobRow.completion_confirmed_at || jobRow.completion_auto_at)
    ) {
      return null;
    }
    const rows = await query<PartyReview>(
      `select r.*, u.name as reviewer_name
       from job_party_reviews r
       join users u on u.id = r.reviewer_user_id
       where r.job_id = $1
       order by r.created_at asc`,
      [job.id],
    );
    const legacy = await query<{ id: string }>(`select id from reviews where job_id = $1`, [job.id]);
    if (rows.length === 0) return null;
    if (rows.every((row) => reviewIsPublished(row.published_at))) return null;
    const customerSubmitted = legacy.length > 0 || rows.some((row) => row.reviewer_role === "customer");
    const tradieSubmitted = rows.some((row) => row.reviewer_role === "tradie");
    const completedAt = jobRow.completed_at || jobRow.updated_at;
    if (!reviewsShouldPublish({ customerSubmitted, tradieSubmitted, completedAt })) return null;
    await query(
      `update job_party_reviews
       set published_at = coalesce(published_at, now()), updated_at = now()
       where job_id = $1 and published_at is null`,
      [job.id],
    );
    return rows[0]?.tradie_id ?? "";
  });
  if (tradieId == null) return false;
  if (tradieId) await refreshTradieLiveRating(tradieId);
  return true;
}

export async function publishAllDueReviews(): Promise<number> {
  const jobs = await sql<{
    id: string;
    status: Job["status"];
    completed_at: string | null;
    updated_at: string;
    completion_confirmed_at: string | null;
    completion_auto_at: string | null;
    is_sample: boolean;
  }>(
    `select distinct j.id, j.status, j.completed_at::text as completed_at, j.updated_at::text as updated_at,
            j.completion_confirmed_at::text as completion_confirmed_at,
            j.completion_auto_at::text as completion_auto_at,
            j.is_sample
     from jobs j
     join job_party_reviews r on r.job_id = j.id
     where j.status = 'Completed'
       and j.is_sample = false
       and (j.completion_confirmed_at is not null or j.completion_auto_at is not null)
       and r.published_at is null`,
  );
  let published = 0;
  for (const job of jobs) {
    if (await publishDueReviewsForJob(job)) published += 1;
  }
  return published;
}

export async function refreshTradieLiveRating(tradieId: string): Promise<void> {
  await sql(
    `update tradie_profiles set
       review_count = (
         select count(*)::int from (
           select r.id
           from reviews r
           join users u on u.id = r.customer_id
           join jobs j on j.id = r.job_id
           where r.tradie_id = $1
             and u.is_demo = false
             and j.is_sample = false
             and u.email not ilike '%@ubertradies.example'
           union all
           select pr.id
           from job_party_reviews pr
           join users cu on cu.id = pr.customer_id
           join users tu on tu.id = pr.reviewer_user_id
           join jobs j on j.id = pr.job_id
           where pr.tradie_id = $1
             and pr.reviewer_role = 'customer'
             and pr.published_at is not null
             and ${LIVE_PARTY_FILTER}
         ) live_reviews
       ),
       rating_avg = (
         select coalesce(round(avg(rating)::numeric, 2), 0) from (
           select r.rating
           from reviews r
           join users u on u.id = r.customer_id
           join jobs j on j.id = r.job_id
           where r.tradie_id = $1
             and u.is_demo = false
             and j.is_sample = false
             and u.email not ilike '%@ubertradies.example'
           union all
           select pr.rating
           from job_party_reviews pr
           join users cu on cu.id = pr.customer_id
           join users tu on tu.id = pr.reviewer_user_id
           join jobs j on j.id = pr.job_id
           where pr.tradie_id = $1
             and pr.reviewer_role = 'customer'
             and pr.published_at is not null
             and ${LIVE_PARTY_FILTER}
         ) live_ratings
       ),
       updated_at = now()
     where id = $1`,
    [tradieId],
  );
}

export async function getCustomerRatingForTradies(customerId: string): Promise<{ rating_avg: string; review_count: number }> {
  const row = await sqlOne<{ rating_avg: string; review_count: number }>(
    `select
       coalesce(round(avg(pr.rating)::numeric, 2), 0)::text as rating_avg,
       count(*)::int as review_count
     from job_party_reviews pr
     join users cu on cu.id = pr.customer_id
     join users tu on tu.id = pr.reviewer_user_id
     join jobs j on j.id = pr.job_id
     where pr.customer_id = $1
       and pr.reviewer_role = 'tradie'
       and pr.published_at is not null
       and ${LIVE_PARTY_FILTER}`,
    [customerId],
  );
  return { rating_avg: row?.rating_avg ?? "0", review_count: row?.review_count ?? 0 };
}

export async function listPublishedCustomerReviews(customerId: string): Promise<PartyReview[]> {
  return sql<PartyReview>(
    `select pr.*, u.name as reviewer_name
     from job_party_reviews pr
     join users u on u.id = pr.reviewer_user_id
     join users cu on cu.id = pr.customer_id
     join users tu on tu.id = pr.reviewer_user_id
     join jobs j on j.id = pr.job_id
     where pr.customer_id = $1
       and pr.reviewer_role = 'tradie'
       and pr.published_at is not null
       and ${LIVE_PARTY_FILTER}
     order by pr.published_at desc
     limit 20`,
    [customerId],
  );
}

export async function savePartyReview(input: {
  job: Job;
  reviewerUserId: string;
  reviewerRole: ReviewerRole;
  revieweeUserId: string;
  tradieId: string;
  rating: number;
  comment: string;
}): Promise<PartyReview> {
  const saved = await withTransaction(async (query) => {
    const locked = await query<{
      id: string;
      status: string;
      completed_at: string | null;
      updated_at: string;
      completion_confirmed_at: string | null;
      completion_auto_at: string | null;
      is_sample: boolean;
    }>(
      `select id, status, completed_at::text as completed_at, updated_at::text as updated_at,
              completion_confirmed_at::text as completion_confirmed_at,
              completion_auto_at::text as completion_auto_at,
              is_sample
       from jobs where id = $1 for update`,
      [input.job.id],
    );
    const jobRow = locked[0];
    if (
      !jobRow ||
      jobRow.status !== "Completed" ||
      jobRow.is_sample ||
      !(jobRow.completion_confirmed_at || jobRow.completion_auto_at)
    ) {
      throw new Error("NOT_READY");
    }
    if (reviewWindowClosed(jobRow.completed_at || jobRow.updated_at)) throw new Error("WINDOW_CLOSED");
    const existing = await query<PartyReview>(
      `select * from job_party_reviews where job_id = $1 and reviewer_role = $2`,
      [input.job.id, input.reviewerRole],
    );
    const current = existing[0];
    if (current?.published_at) {
      throw new Error("PUBLISHED");
    }
    if (current) {
      const rows = await query<PartyReview>(
        `update job_party_reviews
         set rating = $3, comment = $4, updated_at = now()
         where job_id = $1 and reviewer_role = $2 and published_at is null
         returning *`,
        [input.job.id, input.reviewerRole, input.rating, input.comment],
      );
      if (!rows[0]) throw new Error("PUBLISHED");
      return rows[0];
    }
    const rows = await query<PartyReview>(
      `insert into job_party_reviews (
         job_id, reviewer_user_id, reviewer_role, reviewee_user_id, tradie_id, customer_id, rating, comment
       ) values ($1,$2,$3,$4,$5,$6,$7,$8)
       returning *`,
      [
        input.job.id,
        input.reviewerUserId,
        input.reviewerRole,
        input.revieweeUserId,
        input.tradieId,
        input.job.customer_id,
        input.rating,
        input.comment,
      ],
    );
    return rows[0];
  });
  if (!saved) throw new Error("SAVE_FAILED");
  await publishDueReviewsForJob(input.job);
  const latest = await sqlOne<PartyReview>(`select * from job_party_reviews where id = $1`, [saved.id]);
  return latest ?? saved;
}

export async function buildJobReviewState(input: {
  job: Job;
  viewerUserId: string | null;
  viewerRole: string | null;
  tradieProfileId?: string | null;
  operator?: boolean;
}): Promise<JobReviewState> {
  await publishDueReviewsForJob(input.job);
  const legacyReview = await getLegacyReviewForJob(input.job.id);
  const party = await listPartyReviewsForJob(input.job.id);
  const published = Boolean(legacyReview) || (party.length > 0 && party.every((row) => reviewIsPublished(row.published_at)));
  const myReview =
    party.find((row) => row.reviewer_user_id === input.viewerUserId) ??
    null;
  const counterpart = party.find((row) => row.reviewer_user_id !== input.viewerUserId) ?? null;
  const viewerIsParty =
    input.viewerUserId === input.job.customer_id || Boolean(input.tradieProfileId);
  const counterpartReview = canSeeCounterpartReview({
    published: Boolean(counterpart && reviewIsPublished(counterpart.published_at)),
    viewerIsParty: Boolean(input.viewerUserId && viewerIsParty),
    viewerIsOperator: Boolean(input.operator),
  })
    ? counterpart
    : null;

  const bookedComplete = completionIsAwardable(input.job) && Boolean(input.job.booked_quote_id);
  const windowClosed = reviewWindowClosed(input.job.completed_at || input.job.updated_at);
  const isCustomer = input.viewerUserId === input.job.customer_id;
  const isBookedTradie = Boolean(input.tradieProfileId);
  let canSubmit = false;
  if (bookedComplete && !input.job.is_sample) {
    if (isCustomer) {
      canSubmit = canSubmitReview({
        completed: true,
        alreadySubmitted: Boolean(legacyReview || myReview),
        windowClosed,
      });
    }
    if (isBookedTradie && input.viewerRole === "tradie") {
      canSubmit = canSubmitReview({ completed: true, alreadySubmitted: Boolean(myReview), windowClosed });
    }
  }
  const canEdit = Boolean(
    myReview &&
      canEditOwnReview({
        submitted: true,
        published: reviewIsPublished(myReview.published_at),
        windowClosed,
      }),
  );
  const showCustomerRating = input.viewerRole === "tradie" || input.operator;
  return {
    legacyReview,
    myReview,
    counterpartReview: input.operator ? null : counterpartReview,
    published: published || Boolean(legacyReview && party.filter((row) => row.reviewer_role === "tradie").every((row) => reviewIsPublished(row.published_at) || party.length === 0)),
    canSubmit,
    canEdit,
    windowEndsAt: reviewPublishDeadline(input.job.completed_at || input.job.updated_at)?.toISOString() ?? null,
    customerRating: showCustomerRating ? await getCustomerRatingForTradies(input.job.customer_id) : null,
    partyReviews: input.operator ? party : [],
  };
}

export async function reminderAlreadySent(jobId: string, userId: string, day: number): Promise<boolean> {
  const row = await sqlOne<{ id: string }>(
    `select id from review_reminder_deliveries where job_id = $1 and user_id = $2 and reminder_day = $3 and status = 'sent'`,
    [jobId, userId, day],
  );
  return Boolean(row);
}

export async function sentReminderDays(jobId: string, userId: string): Promise<number[]> {
  const rows = await sql<{ reminder_day: number }>(
    `select reminder_day from review_reminder_deliveries where job_id = $1 and user_id = $2 and status = 'sent'`,
    [jobId, userId],
  );
  return rows.map((row) => row.reminder_day);
}
