import { withRole, readJson } from "@/lib/api";
import { confirmCheckoutSession } from "@/lib/payments";
import { stripeConfigured, stripeUnavailableMessage } from "@/lib/stripe";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  return withRole(["customer"], async (user) => {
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
