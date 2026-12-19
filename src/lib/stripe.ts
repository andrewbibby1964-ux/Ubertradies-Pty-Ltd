import { createHmac, timingSafeEqual } from "node:crypto";

const STRIPE_API = "https://api.stripe.com/v1";

export function stripeSecretKey(): string {
  return process.env.STRIPE_SECRET_KEY?.trim() ?? "";
}

export function stripeWebhookSecret(): string {
  return process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? "";
}

export function stripeConfigured(): boolean {
  return stripeSecretKey().startsWith("sk_");
}

export function appOrigin(): string {
  if ((process.env.CURSOR_APP_ID?.trim() ?? "") !== "") {
    return "https://uber-tradies.apps.grok.bot";
  }
  return "http://127.0.0.1:3000";
}

type StripeSession = {
  id: string;
  url: string | null;
  status: string | null;
  payment_status: string | null;
  payment_intent: string | { id?: string } | null;
  client_reference_id: string | null;
  metadata?: Record<string, string>;
  amount_total?: number | null;
  currency?: string | null;
};

async function stripeRequest(path: string, body?: URLSearchParams, idempotencyKey?: string): Promise<StripeSession> {
  const key = stripeSecretKey();
  if (!key.startsWith("sk_")) {
    throw new Error("Stripe is not connected.");
  }
  const response = await fetch(`${STRIPE_API}${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${key}`,
      ...(body ? { "content-type": "application/x-www-form-urlencoded" } : {}),
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body,
  });
  const data = (await response.json()) as StripeSession & { error?: { message?: string } };
  if (!response.ok) {
    throw new Error(data.error?.message || "Stripe request failed.");
  }
  return data;
}

export async function createCheckoutSession(input: {
  paymentId: string;
  jobId: string;
  quoteId: string;
  title: string;
  amountCents: number;
}): Promise<StripeSession> {
  const origin = appOrigin();
  const body = new URLSearchParams();
  body.set("mode", "payment");
  body.set("success_url", `${origin}/jobs/${input.jobId}?session_id={CHECKOUT_SESSION_ID}`);
  body.set("cancel_url", `${origin}/jobs/${input.jobId}?payment=cancelled`);
  body.set("client_reference_id", input.paymentId);
  body.set("metadata[payment_id]", input.paymentId);
  body.set("metadata[job_id]", input.jobId);
  body.set("metadata[quote_id]", input.quoteId);
  body.set("line_items[0][quantity]", "1");
  body.set("line_items[0][price_data][currency]", "aud");
  body.set("line_items[0][price_data][unit_amount]", String(input.amountCents));
  body.set("line_items[0][price_data][product_data][name]", input.title.slice(0, 120));
  return stripeRequest("/checkout/sessions", body, `checkout-${input.paymentId}`);
}

export async function expireCheckoutSession(sessionId: string): Promise<void> {
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return;
  try {
    await stripeRequest(`/checkout/sessions/${sessionId}/expire`, new URLSearchParams());
  } catch {
    // An already expired or completed session cannot be reused.
  }
}

export async function retrieveCheckoutSession(sessionId: string): Promise<StripeSession> {
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
    throw new Error("Invalid checkout session.");
  }
  return stripeRequest(`/checkout/sessions/${sessionId}`);
}

export function paymentIntentId(session: StripeSession): string | null {
  if (typeof session.payment_intent === "string") return session.payment_intent;
  return session.payment_intent?.id ?? null;
}

export function verifyStripeSignature(rawBody: string, header: string | null): boolean {
  const secret = stripeWebhookSecret();
  if (!secret || !header) return false;
  const parts = Object.fromEntries(
    header.split(",").map((part) => {
      const [key, ...rest] = part.split("=");
      return [key.trim(), rest.join("=")];
    }),
  );
  const timestamp = parts.t;
  const signature = parts.v1;
  if (!timestamp || !signature) return false;
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > 300) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  const left = Buffer.from(expected, "utf8");
  const right = Buffer.from(signature, "utf8");
  return left.length === right.length && timingSafeEqual(left, right);
}
