import { clientIp, rateLimit, readJson, TOO_MANY_REQUESTS, withUser } from "@/lib/api";
import {
  retrieveCheckoutSession,
  retrieveInvoice,
  retrieveSubscription,
  stripeConfigured,
  stripeObjectId,
  stripeUnavailableMessage,
} from "@/lib/stripe";
import { grantPaidSubscriptionInvoice, syncSubscriptionCheckoutSession } from "@/lib/subscriptions";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  return withUser(async (user) => {
    const ip = clientIp(request);
    if (!(await rateLimit(`subscription-confirm:${user.id}`, 12, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (!(await rateLimit(`subscription-confirm-ip:${ip}`, 16, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (user.is_demo) return jsonError("Sample and demo accounts are never charged.", 400);
    if (!stripeConfigured()) return jsonError(stripeUnavailableMessage(), 503);
    const body = await readJson(request);
    const sessionId = typeof body?.sessionId === "string" ? body.sessionId : "";
    if (!sessionId) return jsonError("Checkout session is required.");
    const subscription = await syncSubscriptionCheckoutSession(sessionId, user.id);
    if (!subscription) return jsonError("Plan checkout could not be confirmed.", 400);

    const session = await retrieveCheckoutSession(sessionId);
    const subscriptionId = stripeObjectId(session.subscription);
    if (subscriptionId) {
      const stripeSub = await retrieveSubscription(subscriptionId);
      const latestInvoiceId = stripeObjectId(stripeSub.latest_invoice);
      if (latestInvoiceId) {
        const invoice = await retrieveInvoice(latestInvoiceId);
        await grantPaidSubscriptionInvoice(invoice);
      }
    }
    return jsonOk({ subscription });
  });
}
