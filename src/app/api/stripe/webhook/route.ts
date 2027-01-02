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
import { handleSubscriptionWebhookEvent } from "@/lib/subscriptions";
import { jsonError, jsonOk } from "@/lib/validate";

const FULFILLMENT_EVENTS = new Set(["checkout.session.completed", "checkout.session.async_payment_succeeded"]);
const SUBSCRIPTION_EVENTS = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "invoice.paid",
  "invoice.payment_succeeded",
  "invoice.payment_failed",
  "customer.subscription.updated",
  "customer.subscription.deleted",
]);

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

  let event: { type?: string; data?: { object?: { id?: string; payment_status?: string; mode?: string } } };
  try {
    event = JSON.parse(rawBody) as {
      type?: string;
      data?: { object?: { id?: string; payment_status?: string; mode?: string } };
    };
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
      } else if (session.metadata?.kind === "tradie_subscription" || session.mode === "subscription") {
        await handleSubscriptionWebhookEvent(event);
      } else {
        await confirmCheckoutSession(sessionId);
      }
    }
  } else if (event.type && SUBSCRIPTION_EVENTS.has(event.type)) {
    await handleSubscriptionWebhookEvent(event);
  }
  return jsonOk({ received: true });
}
