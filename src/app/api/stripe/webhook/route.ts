import { confirmCreditCheckoutSession } from "@/lib/credit-ledger";
import { maybeAwardTradieReferral } from "@/lib/invite-referrals";
import { confirmCheckoutSession } from "@/lib/payments";
import {
  retrieveCheckoutSession,
  stripeConfigured,
  stripeUnavailableMessage,
  stripeWebhookConfigured,
  verifyStripeSignature,
} from "@/lib/stripe";
import { jsonError, jsonOk } from "@/lib/validate";

const FULFILLMENT_EVENTS = new Set(["checkout.session.completed", "checkout.session.async_payment_succeeded"]);

export async function POST(request: Request) {
  if (!stripeConfigured()) {
    return jsonError(stripeUnavailableMessage(), 503);
  }
  if (!stripeWebhookConfigured()) {
    return jsonError("Stripe webhook confirmation is not connected yet.", 503);
  }
  const rawBody = await request.text();
  if (!verifyStripeSignature(rawBody, request.headers.get("stripe-signature"))) {
    return jsonError("Invalid Stripe signature.", 400);
  }

  let event: { type?: string; data?: { object?: { id?: string; payment_status?: string } } };
  try {
    event = JSON.parse(rawBody) as { type?: string; data?: { object?: { id?: string; payment_status?: string } } };
  } catch {
    return jsonError("Invalid Stripe payload.", 400);
  }

  const sessionId = event.data?.object?.id;
  if (event.type && FULFILLMENT_EVENTS.has(event.type) && sessionId) {
    if (event.data?.object?.payment_status !== "unpaid") {
      const session = await retrieveCheckoutSession(sessionId);
      if (session.metadata?.kind === "credit_pack") {
        const purchase = await confirmCreditCheckoutSession(sessionId);
        if (purchase?.status === "paid") await maybeAwardTradieReferral(purchase.user_id).catch(() => false);
      } else {
        await confirmCheckoutSession(sessionId);
      }
    }
  }
  return jsonOk({ received: true });
}
