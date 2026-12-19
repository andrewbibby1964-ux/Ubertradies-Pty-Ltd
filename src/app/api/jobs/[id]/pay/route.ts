import { withRole, readJson } from "@/lib/api";
import { sqlOne } from "@/lib/db";
import { getJob } from "@/lib/queries";
import { amountCents, getPaymentForJob } from "@/lib/payments";
import { createCheckoutSession, stripeConfigured } from "@/lib/stripe";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return withRole(["customer"], async (user) => {
    const { id } = await context.params;
    const job = await getJob(id);
    if (!job) return jsonError("Job not found", 404);
    if (job.customer_id !== user.id) return jsonError("You cannot pay for this job", 403);
    if (job.is_sample || user.is_demo) {
      return jsonError("Sample jobs cannot be charged.", 400);
    }
    if (job.status !== "Open" && job.status !== "Quoted") {
      return jsonError("This job is already booked.");
    }
    if (!stripeConfigured()) {
      return jsonError("Stripe is not connected yet. No charge was taken.", 503);
    }

    const body = await readJson(request);
    const quoteId = typeof body?.quoteId === "string" ? body.quoteId : "";
    const quote = await sqlOne<{ id: string; status: string; price: string; is_sample: boolean }>(
      "select id, status, price::text as price, is_sample from quotes where id = $1 and job_id = $2",
      [quoteId, job.id],
    );
    if (!quote || quote.status !== "submitted") return jsonError("Quote not found", 404);
    if (quote.is_sample) return jsonError("Sample quotes cannot be charged.", 400);

    const cents = amountCents(quote.price);
    if (cents < 50) return jsonError("The quote amount is too small to charge.");

    const existingPaid = await sqlOne<{ id: string }>(
      `select id from payments where quote_id = $1 and status = 'paid'`,
      [quote.id],
    );
    if (existingPaid) return jsonError("This quote is already paid.", 409);

    const payment =
      (await sqlOne<{ id: string }>(
        `insert into payments (job_id, quote_id, customer_id, amount_cents)
         values ($1, $2, $3, $4)
         returning id`,
        [job.id, quote.id, user.id, cents],
      )) ?? null;
    if (!payment) return jsonError("Could not start payment", 500);

    let session;
    try {
      session = await createCheckoutSession({
        paymentId: payment.id,
        jobId: job.id,
        quoteId: quote.id,
        title: `Uber Tradies booking: ${job.title}`,
        amountCents: cents,
      });
    } catch {
      return jsonError("Could not start Stripe checkout. No charge was taken.", 502);
    }
    if (!session.url) return jsonError("Stripe did not return a checkout link.", 502);

    await sqlOne(`update payments set stripe_session_id = $2 where id = $1 returning id`, [payment.id, session.id]);
    const latest = await getPaymentForJob(job.id);
    return jsonOk({ url: session.url, paymentId: latest?.id ?? payment.id });
  });
}
