import { clientIp, rateLimit, readJson, TOO_MANY_REQUESTS, withRole } from "@/lib/api";
import { loadCustomerContact, notifyCustomer } from "@/lib/customer-delivery";
import { withTransaction } from "@/lib/db";
import { getJob } from "@/lib/queries";
import { sqlOne } from "@/lib/db";
import { assertQuoteCanBeAccepted, JobConflictError } from "@/lib/job-guards";
import { usersAreLinked } from "@/lib/account-links";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return withRole(["customer"], async (user) => {
    const ip = clientIp(request);
    if (!(await rateLimit(`quote-accept:${user.id}`, 12, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (!(await rateLimit(`quote-accept-ip:${ip}`, 16, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    const { id } = await context.params;
    const job = await getJob(id);
    if (!job) return jsonError("Job not found", 404);
    if (job.customer_id !== user.id) return jsonError("You cannot book this job", 403);
    if (!job.is_sample && user.is_demo) {
      return jsonError("Demo accounts cannot accept quotes on live jobs.", 403);
    }
    if (job.status !== "Open" && job.status !== "Quoted") {
      return jsonError("This job is already booked.");
    }
    const body = await readJson(request);
    const quoteId = typeof body?.quoteId === "string" ? body.quoteId : "";
    const quote = await sqlOne<{ id: string; status: string; user_id: string }>(
      `select q.id, q.status, p.user_id
       from quotes q join tradie_profiles p on p.id = q.tradie_id
       where q.id = $1 and q.job_id = $2`,
      [quoteId, job.id],
    );
    if (!quote || quote.status !== "submitted") return jsonError("Quote not found", 404);
    if (!job.is_sample && (await usersAreLinked(user.id, quote.user_id))) {
      return jsonError("Linked accounts cannot book this job.", 403);
    }

    try {
      await withTransaction(async (query) => {
        await assertQuoteCanBeAccepted(query, { jobId: job.id, quoteId: quote.id });
        await query(`update quotes set status = 'declined' where job_id = $1 and id <> $2 and status = 'submitted'`, [
          job.id,
          quote.id,
        ]);
        await query(`update quotes set status = 'accepted', accepted_at = now() where id = $1`, [quote.id]);
        await query(
          `update jobs set status = 'Booked', booked_quote_id = $1, updated_at = now() where id = $2`,
          [quote.id, job.id],
        );
      });
    } catch (error) {
      if (error instanceof JobConflictError) return jsonError(error.message, 409);
      throw error;
    }

    try {
      const customer = await loadCustomerContact(user.id);
      const booked = (await getJob(job.id)) ?? job;
      if (customer) {
        await notifyCustomer({
          job: booked,
          userId: user.id,
          email: customer.email,
          phone: customer.phone,
          channel: booked.customer_delivery_channel ?? customer.lead_delivery_channel,
          event: "booking_accepted",
          skipSend: Boolean(booked.is_sample || customer.is_demo),
        });
      }
    } catch {
      // Booking stays recorded even if email or SMS is unavailable.
    }

    return jsonOk({ ok: true, settlement: "off_platform" });
  });
}
