import { withRole, readJson } from "@/lib/api";
import { sqlOne, withTransaction } from "@/lib/db";
import { getJob, getReviewForJob } from "@/lib/queries";
import { completionIsAwardable, finalizeTimedOutCompletion, jobPartiesAreLinked } from "@/lib/job-completion";
import { cleanMultiline, jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return withRole(["customer"], async (user) => {
    const { id } = await context.params;
    const loaded = await getJob(id);
    if (!loaded) return jsonError("Job not found", 404);
    const job = await finalizeTimedOutCompletion(loaded);
    if (job.customer_id !== user.id) return jsonError("You cannot review this job", 403);
    if (user.is_demo || job.is_sample) {
      return jsonError("Demo and sample jobs cannot leave public reviews.", 403);
    }
    if (!completionIsAwardable(job) || !job.booked_quote_id) {
      return jsonError("Reviews are available after the customer confirms the job is completed.");
    }
    if (await jobPartiesAreLinked(job)) {
      return jsonError("Linked accounts cannot leave a public review.", 403);
    }
    if (await getReviewForJob(job.id)) return jsonError("This job already has a review.", 409);

    const body = await readJson(request);
    const rating = Number(body?.rating);
    const comment = cleanMultiline(body?.comment, 1000);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return jsonError("Choose a rating from 1 to 5.");

    const quote = await sqlOne<{ tradie_id: string }>("select tradie_id from quotes where id = $1", [job.booked_quote_id]);
    if (!quote) return jsonError("Booked quote not found", 404);

    const review = await withTransaction(async (query) => {
      const rows = await query(
        `insert into reviews (job_id, customer_id, tradie_id, rating, comment)
         values ($1,$2,$3,$4,$5) returning *`,
        [job.id, user.id, quote.tradie_id, rating, comment],
      );
      await query(
        `update tradie_profiles set
           review_count = (
             select count(*)::int
             from reviews r
             join users u on u.id = r.customer_id
             join jobs j on j.id = r.job_id
             where r.tradie_id = $1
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
               and u.is_demo = false
               and j.is_sample = false
               and u.email not ilike '%@ubertradies.example'
           ),
           updated_at = now()
         where id = $1`,
        [quote.tradie_id],
      );
      return rows[0];
    });

    return jsonOk({ review }, 201);
  });
}
