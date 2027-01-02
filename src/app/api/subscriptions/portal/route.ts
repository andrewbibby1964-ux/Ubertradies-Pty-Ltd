import { clientIp, rateLimit, TOO_MANY_REQUESTS, withRole } from "@/lib/api";
import { appOrigin, createBillingPortalSession, stripeConfigured, stripeUnavailableMessage } from "@/lib/stripe";
import { stripeCustomerIdForUser } from "@/lib/subscriptions";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  return withRole(["tradie"], async (user) => {
    const ip = clientIp(request);
    if (!(await rateLimit(`subscription-portal:${user.id}`, 8, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (!(await rateLimit(`subscription-portal-ip:${ip}`, 12, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (user.is_demo) return jsonError("Sample and demo accounts are never charged.", 400);
    if (!stripeConfigured()) return jsonError(stripeUnavailableMessage(), 503);
    const customerId = await stripeCustomerIdForUser(user.id);
    if (!customerId) return jsonError("No Stripe customer is saved for this account yet.", 400);
    try {
      const session = await createBillingPortalSession({
        customerId,
        origin: appOrigin(request),
      });
      if (!session.url) return jsonError("Stripe did not return a billing portal link.", 502);
      return jsonOk({ url: session.url });
    } catch {
      return jsonError("Could not open the Stripe billing portal.", 502);
    }
  });
}
