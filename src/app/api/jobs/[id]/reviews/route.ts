import { rateLimit, withRole, readJson } from "@/lib/api";
import { sqlOne, withTransaction } from "@/lib/db";
import { getJob, getTradieByUserId, listReviewsForJob } from "@/lib/queries";
import { publishDueReviewsForJob, refreshTradieRating } from "@/lib/review-publish";
import { cleanMultiline, jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return withRole(["customer", "tradie"], async (user) => {
    if (!(await rateLimit(`review:${user.id}`, 8, 10 * 60 * 1000))) {
      return jsonError("Too many review submissions. Try again later.", 429);
    }
    const { id } = await context.params;
    const job = await getJob(id);
    if (!job) return jsonError("Job not found", 404);
    if (user.is_demo || job.is_sample) {
      return jsonError("Demo and sample jobs cannot leave public reviews.", 403);
    }
    if (job.status !== "Completed" || !job.booked_quote_id) {
      return jsonError("Reviews are available after the job is completed.");
    }

    const quote = await sqlOne<{ tradie_id: string; user_id: string }>(
      `select q.tradie_id, p.user_id
       from quotes q
       join tradie_profiles p on p.id = q.tradie_id
       where q.id = $1`,
      [job.booked_quote_id],
    );
    if (!quote) return jsonError("Booked quote not found", 404);

    const reviewerRole = user.role === "tradie" ? "tradie" : "customer";
    if (reviewerRole === "customer" && job.customer_id !== user.id) {
      return jsonError("You cannot review this job", 403);
    }
    if (reviewerRole === "tradie") {
      const profile = await getTradieByUserId(user.id);
      if (!profile || profile.id !== quote.tradie_id) {
        return jsonError("You cannot review this job", 403);
      }
    }

    const existing = (await listReviewsForJob(job.id)).find((review) => review.reviewer_role === reviewerRole);
    if (existing?.published_at) return jsonError("Published reviews cannot be edited.", 409);
    if (existing) return jsonError("This job already has your review.", 409);

    const body = await readJson(request);
    const rating = Number(body?.rating);
    const comment = cleanMultiline(body?.comment, 1000);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return jsonError("Choose a rating from 1 to 5.");

    const review = await withTransaction(async (query) => {
      const rows = await query(
        `insert into reviews (job_id, customer_id, tradie_id, rating, comment, reviewer_role)
         values ($1,$2,$3,$4,$5,$6) returning *`,
        [job.id, job.customer_id, quote.tradie_id, rating, comment, reviewerRole],
      );
      return rows[0];
    });

    await publishDueReviewsForJob(job.id);
    const published = (await listReviewsForJob(job.id)).find((row) => row.id === (review as { id: string }).id);
    if (published?.published_at && reviewerRole === "customer") {
      await refreshTradieRating(quote.tradie_id);
    }

    return jsonOk({ review: published ?? review }, 201);
  });
}
