import { confirmCheckoutSession } from "@/lib/payments";
import { stripeConfigured, verifyStripeSignature } from "@/lib/stripe";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  if (!stripeConfigured()) return jsonError("Stripe is not connected.", 503);
  const rawBody = await request.text();
  if (!verifyStripeSignature(rawBody, request.headers.get("stripe-signature"))) {
    return jsonError("Invalid Stripe signature.", 400);
  }

  let event: { type?: string; data?: { object?: { id?: string } } };
  try {
    event = JSON.parse(rawBody) as { type?: string; data?: { object?: { id?: string } } };
  } catch {
    return jsonError("Invalid Stripe payload.", 400);
  }

  if (event.type === "checkout.session.completed" && event.data?.object?.id) {
    await confirmCheckoutSession(event.data.object.id);
  }
  return jsonOk({ received: true });
}
