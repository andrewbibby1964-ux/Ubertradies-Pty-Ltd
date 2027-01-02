import { clientIp, rateLimit, readJson, TOO_MANY_REQUESTS, withUser } from "@/lib/api";
import { confirmCreditCheckoutSession } from "@/lib/credit-ledger";
import { maybeAwardTradieReferral } from "@/lib/invite-referrals";
import { stripeConfigured, stripeUnavailableMessage } from "@/lib/stripe";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  return withUser(async (user) => {
    const ip = clientIp(request);
    if (!(await rateLimit(`credits-confirm:${user.id}`, 12, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (!(await rateLimit(`credits-confirm-ip:${ip}`, 16, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (user.is_demo) return jsonError("Sample and demo accounts are never charged.", 400);
    if (!stripeConfigured()) return jsonError(stripeUnavailableMessage(), 503);
    const body = await readJson(request);
    const sessionId = typeof body?.sessionId === "string" ? body.sessionId : "";
    if (!sessionId) return jsonError("Checkout session is required.");
    const purchase = await confirmCreditCheckoutSession(sessionId, user.id);
    if (!purchase) return jsonError("Credit purchase could not be confirmed.", 400);
    if (purchase.status !== "paid") return jsonError("Payment is not complete yet.", 402);
    if (user.role === "tradie") await maybeAwardTradieReferral(user.id).catch(() => false);
    return jsonOk({ purchase });
  });
}
