import { withRole, readJson } from "@/lib/api";
import { sqlOne } from "@/lib/db";
import { isActiveRegion, stripeCurrencyForRegion } from "@/lib/constants";
import { getJob } from "@/lib/queries";
import {
  amountCents,
  attachCheckoutSession,
  cancelPendingPayment,
  claimPendingPayment,
  confirmCheckoutSession,
} from "@/lib/payments";
import {
  appOrigin,
  createCheckoutSession,
  expireCheckoutSession,
  retrieveCheckoutSession,
  stripeConfigured,
  stripeUnavailableMessage,
} from "@/lib/stripe";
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
    if (!isActiveRegion(job.region)) {
      return jsonError("Checkout stays held for markets that are not open for live trading.", 400);
    }
    if (job.status !== "Open" && job.status !== "Quoted") {
      return jsonError("This job is already booked.");
    }
    if (!stripeConfigured()) {
      return jsonError(stripeUnavailableMessage(), 503);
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

    const currency = stripeCurrencyForRegion(job.region);
    let payment = await claimPendingPayment({
      jobId: job.id,
      quoteId: quote.id,
      customerId: user.id,
      amountCents: cents,
      currency,
    });

    if (payment.quote_id !== quote.id || payment.amount_cents !== cents || payment.currency !== currency) {
      if (payment.stripe_session_id) await expireCheckoutSession(payment.stripe_session_id);
      await cancelPendingPayment(payment.id);
      payment = await claimPendingPayment({
        jobId: job.id,
        quoteId: quote.id,
        customerId: user.id,
        amountCents: cents,
        currency,
      });
    }

    if (payment.stripe_session_id) {
      try {
        const existing = await retrieveCheckoutSession(payment.stripe_session_id);
        if (existing.payment_status === "paid") {
          await confirmCheckoutSession(existing.id, user.id);
          return jsonError("This quote is already paid.", 409);
        }
        if (existing.status === "open" && existing.url) {
          return jsonOk({ url: existing.url, paymentId: payment.id, reused: true });
        }
      } catch {
        // Fall through and replace a session Stripe can no longer open.
      }
      await expireCheckoutSession(payment.stripe_session_id);
    }

    let session;
    try {
      session = await createCheckoutSession({
        paymentId: payment.id,
        jobId: job.id,
        quoteId: quote.id,
        title: `Uber Tradies booking: ${job.title}`,
        amountCents: cents,
        currency,
        origin: appOrigin(request),
      });
    } catch {
      return jsonError("Could not start Stripe checkout. No charge was taken.", 502);
    }
    if (!session.url) return jsonError("Stripe did not return a checkout link.", 502);

    await attachCheckoutSession(payment.id, session.id);
    return jsonOk({ url: session.url, paymentId: payment.id, reused: false });
  });
}
