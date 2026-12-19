import { withRole, readJson } from "@/lib/api";
import { sqlOne, withTransaction } from "@/lib/db";
import { isInternationalRegion } from "@/lib/constants";
import { getJob } from "@/lib/queries";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return withRole(["customer"], async (user) => {
    const { id } = await context.params;
    const job = await getJob(id);
    if (!job) return jsonError("Job not found", 404);
    if (job.customer_id !== user.id) return jsonError("You cannot book this job", 403);
    if (job.status !== "Open" && job.status !== "Quoted") {
      return jsonError("This job is already booked.");
    }
    if (!job.is_sample && !user.is_demo && !isInternationalRegion(job.region)) {
      return jsonError("Pay this quote with Stripe to book the job.", 402);
    }
    const body = await readJson(request);
    const quoteId = typeof body?.quoteId === "string" ? body.quoteId : "";
    const quote = await sqlOne<{ id: string; status: string }>(
      "select id, status from quotes where id = $1 and job_id = $2",
      [quoteId, job.id],
    );
    if (!quote || quote.status !== "submitted") return jsonError("Quote not found", 404);

    await withTransaction(async (query) => {
      await query(`update quotes set status = 'declined' where job_id = $1 and id <> $2 and status = 'submitted'`, [
        job.id,
        quote.id,
      ]);
      await query(`update quotes set status = 'accepted' where id = $1`, [quote.id]);
      await query(
        `update jobs set status = 'Booked', booked_quote_id = $1, updated_at = now() where id = $2`,
        [quote.id, job.id],
      );
    });

    return jsonOk({ ok: true });
  });
}
