import { rateLimit, readJson, withUser } from "@/lib/api";
import { sqlOne } from "@/lib/db";
import { completionIsAwardable, finalizeTimedOutCompletion, jobPartiesAreLinked } from "@/lib/job-completion";
import { getJob, getTradieByUserId } from "@/lib/queries";
import { getLegacyReviewForJob, savePartyReview } from "@/lib/review-store";
import { cleanMultiline, jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return withUser(async (user) => {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`review-submit:${user.id}`, 8, 10 * 60 * 1000))) {
      return jsonError("Too many review submissions. Try again later.", 429);
    }
    if (!(await rateLimit(`review-submit-ip:${ip}`, 12, 10 * 60 * 1000))) {
      return jsonError("Too many review submissions. Try again later.", 429);
    }

    const { id } = await context.params;
    const loaded = await getJob(id);
    if (!loaded) return jsonError("Job not found", 404);
    const job = await finalizeTimedOutCompletion(loaded);
    if (user.is_demo || job.is_sample) {
      return jsonError("Demo and sample jobs cannot leave public reviews.", 403);
    }
    if (!completionIsAwardable(job) || !job.booked_quote_id) {
      return jsonError("Reviews are available after the customer confirms the job is completed.");
    }
    if (job.customer_id !== user.id && user.role !== "tradie") {
      return jsonError("You cannot review this job", 403);
    }
    if (await jobPartiesAreLinked(job)) {
      return jsonError("Linked accounts cannot leave a public review.", 403);
    }

    const quote = await sqlOne<{ tradie_id: string; tradie_user_id: string }>(
      `select q.tradie_id, p.user_id as tradie_user_id
       from quotes q
       join tradie_profiles p on p.id = q.tradie_id
       join users u on u.id = p.user_id
       where q.id = $1
         and u.is_demo = false`,
      [job.booked_quote_id],
    );
    if (!quote) return jsonError("Booked quote not found", 404);

    const isCustomer = job.customer_id === user.id;
    const profile = user.role === "tradie" ? await getTradieByUserId(user.id) : null;
    const isBookedTradie = Boolean(profile && profile.id === quote.tradie_id);
    if (!isCustomer && !isBookedTradie) return jsonError("You cannot review this job", 403);

    const reviewerRole = isCustomer ? "customer" : "tradie";
    if (isCustomer && (await getLegacyReviewForJob(job.id))) {
      return jsonError("This job already has a review.", 409);
    }

    const body = await readJson(request);
    const rating = Number(body?.rating);
    const comment = cleanMultiline(body?.comment, 1000);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return jsonError("Choose a rating from 1 to 5.");

    try {
      const review = await savePartyReview({
        job,
        reviewerUserId: user.id,
        reviewerRole,
        revieweeUserId: isCustomer ? quote.tradie_user_id : job.customer_id,
        tradieId: quote.tradie_id,
        rating,
        comment,
      });
      return jsonOk({ review }, review.published_at ? 200 : 201);
    } catch (error) {
      if (error instanceof Error && error.message === "PUBLISHED") {
        return jsonError("Published reviews cannot be edited.", 409);
      }
      if (error instanceof Error && error.message === "WINDOW_CLOSED") {
        return jsonError("The review window for this job has closed.", 409);
      }
      throw error;
    }
  });
}
