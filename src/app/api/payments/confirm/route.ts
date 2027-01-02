import { clientIp, rateLimit, readJson, TOO_MANY_REQUESTS, withRole } from "@/lib/api";
import { confirmCheckoutSession } from "@/lib/payments";
import { stripeConfigured, stripeUnavailableMessage } from "@/lib/stripe";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  return withRole(["customer"], async (user) => {
    const ip = clientIp(request);
    if (!(await rateLimit(`payments-confirm:${user.id}`, 12, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (!(await rateLimit(`payments-confirm-ip:${ip}`, 16, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (!stripeConfigured()) return jsonError(stripeUnavailableMessage(), 503);
    const body = await readJson(request);
    const sessionId = typeof body?.sessionId === "string" ? body.sessionId : "";
    if (!sessionId) return jsonError("Checkout session is required.");
    const payment = await confirmCheckoutSession(sessionId, user.id);
    if (!payment) return jsonError("Payment could not be confirmed.", 400);
    if (payment.status !== "paid") return jsonError("Payment is not complete yet.", 402);
    return jsonOk({ payment });
  });
}
