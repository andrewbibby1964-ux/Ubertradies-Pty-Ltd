import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const STRIPE_API = "https://api.stripe.com/v1";

export function stripeSecretKey(): string {
  return process.env.STRIPE_SECRET_KEY?.trim() ?? "";
}

export function stripeWebhookSecret(): string {
  return process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? "";
}

export function stripeConfigured(): boolean {
  const key = stripeSecretKey();
  return key.startsWith("sk_") || key.startsWith("rk_");
}

export function stripeUnavailableMessage(): string {
  return "Stripe Checkout is not connected yet. No charge was taken.";
}

export function stripeWebhookConfigured(): boolean {
  return stripeWebhookSecret().length > 0;
}

function trimOrigin(value: string): string {
  return value.replace(/\/$/, "");
}

export function allowedCheckoutHost(host: string): boolean {
  const hostname = host.split(":")[0]?.trim().toLowerCase() ?? "";
  if (!hostname || hostname.includes("/") || hostname.includes("\\") || hostname.includes("@")) return false;
  if (hostname === "localhost" || hostname === "127.0.0.1") return true;
  if (hostname === "ubertradies.site" || hostname === "www.ubertradies.site") return true;
  if (hostname === "uber-tradies.apps.grok.bot") return true;
  if (
    hostname === "ubertradies.vercel.app" ||
    hostname === "ubertradies-pty-ltd.vercel.app" ||
    hostname === "ubertradies-pty-ltd-tlm7.vercel.app"
  ) {
    return true;
  }
  if (!hostname.endsWith("-ubertradies-ecd38f1d.vercel.app")) return false;
  return (
    hostname.startsWith("ubertradies-") ||
    hostname.startsWith("ubertradies-pty-ltd-") ||
    hostname.startsWith("ubertradies-pty-ltd-tlm7-")
  );
}

function originFromHost(host: string, proto: string): string | null {
  if (!allowedCheckoutHost(host)) return null;
  const scheme = proto === "http" ? "http" : "https";
  return `${scheme}://${host}`;
}

export function appOrigin(request?: Request): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim() || process.env.APP_URL?.trim();
  if (explicit) return trimOrigin(explicit);

  if (request) {
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
    if (forwardedHost) {
      const forwardedOrigin = originFromHost(forwardedHost, forwardedProto);
      if (forwardedOrigin) return forwardedOrigin;
    }
    try {
      const url = new URL(request.url);
      const requestOrigin = originFromHost(url.host, url.protocol.replace(":", ""));
      if (requestOrigin) return requestOrigin;
    } catch {
      // Fall through to environment defaults.
    }
  }

  const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProduction) return `https://${vercelProduction.replace(/^https?:\/\//, "")}`;
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) return `https://${vercelUrl.replace(/^https?:\/\//, "")}`;

  if ((process.env.CURSOR_APP_ID?.trim() ?? "") !== "") {
    return "https://uber-tradies.apps.grok.bot";
  }
  if (process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production") {
    return "https://ubertradies.site";
  }
  return "http://127.0.0.1:3000";
}

export type StripeSession = {
  id: string;
  url: string | null;
  status: string | null;
  payment_status: string | null;
  payment_intent: string | { id?: string } | null;
  client_reference_id: string | null;
  metadata?: Record<string, string>;
  amount_total?: number | null;
  currency?: string | null;
  mode?: string | null;
  customer?: string | { id?: string } | null;
  subscription?: string | { id?: string } | null;
  customer_email?: string | null;
};

export type StripeSubscription = {
  id: string;
  status: string;
  customer: string | { id?: string } | null;
  cancel_at_period_end?: boolean;
  current_period_start?: number;
  current_period_end?: number;
  metadata?: Record<string, string>;
  items?: {
    data?: Array<{
      current_period_start?: number;
      current_period_end?: number;
      price?: {
        id?: string;
        unit_amount?: number | null;
        currency?: string | null;
        metadata?: Record<string, string>;
        product?: string | { id?: string; metadata?: Record<string, string> } | null;
      } | null;
    }>;
  };
  latest_invoice?: string | { id?: string } | null;
};

export type StripeInvoice = {
  id: string;
  status: string | null;
  paid?: boolean;
  amount_paid?: number | null;
  currency?: string | null;
  billing_reason?: string | null;
  customer?: string | { id?: string } | null;
  subscription?: string | { id?: string } | null;
  parent?: {
    subscription_details?: { subscription?: string | { id?: string } | null } | null;
  } | null;
  metadata?: Record<string, string>;
};

export type StripePortalSession = {
  id: string;
  url: string | null;
};

async function stripeRequest<T>(path: string, body?: URLSearchParams, idempotencyKey?: string): Promise<T> {
  const key = stripeSecretKey();
  if (!key.startsWith("sk_") && !key.startsWith("rk_")) {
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
  const data = (await response.json()) as T & { error?: { message?: string } };
  if (!response.ok) {
    throw new Error(data.error?.message || "Stripe request failed.");
  }
  return data;
}

export function stripeObjectId(value: string | { id?: string } | null | undefined): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  return value.id ?? null;
}

/** Stripe API 2025-03-31 and later moved this field from the invoice to invoice.parent. */
export function subscriptionIdFromInvoice(invoice: StripeInvoice): string | null {
  return (
    stripeObjectId(invoice.subscription) || stripeObjectId(invoice.parent?.subscription_details?.subscription) || null
  );
}

/** Stripe API 2025-03-31 and later moved the billing period from the subscription to its items. */
export function subscriptionPeriod(subscription: StripeSubscription): { start: number | null; end: number | null } {
  const item = subscription.items?.data?.[0];
  return {
    start: subscription.current_period_start ?? item?.current_period_start ?? null,
    end: subscription.current_period_end ?? item?.current_period_end ?? null,
  };
}

export async function createCreditCheckoutSession(input: {
  purchaseId: string;
  packId: string;
  packName: string;
  credits: number;
  amountCents: number;
  currency: string;
  origin?: string;
  baseAmountAud?: number;
  fxRate?: number;
  fxAsOf?: string;
}): Promise<StripeSession> {
  const origin = input.origin || appOrigin();
  const currency = input.currency.trim().toLowerCase();
  if (!/^[a-z]{3}$/.test(currency)) {
    throw new Error("Checkout currency is invalid.");
  }
  const body = new URLSearchParams();
  body.set("mode", "payment");
  body.set("success_url", `${origin}/payments?session_id={CHECKOUT_SESSION_ID}`);
  body.set("cancel_url", `${origin}/payments?checkout=cancelled`);
  body.set("client_reference_id", input.purchaseId);
  body.set("metadata[kind]", "credit_pack");
  body.set("metadata[purchase_id]", input.purchaseId);
  body.set("metadata[pack_id]", input.packId);
  body.set("metadata[base_currency]", "AUD");
  if (input.baseAmountAud != null) body.set("metadata[base_amount_aud]", String(input.baseAmountAud));
  if (input.fxRate != null) body.set("metadata[fx_rate]", String(input.fxRate));
  if (input.fxAsOf) body.set("metadata[fx_as_of]", input.fxAsOf);
  body.set("metadata[presentment_currency]", currency);
  const yearlyLeadPack = input.packId.startsWith("yearly-") || input.packId.startsWith("monthly-");
  if (input.packId === "advertise" || yearlyLeadPack) {
    body.set("metadata[billing_interval]", "year");
    body.set("metadata[duration_months]", "12");
  }
  body.set("line_items[0][quantity]", "1");
  body.set("line_items[0][price_data][currency]", currency);
  body.set("line_items[0][price_data][unit_amount]", String(input.amountCents));
  body.set(
    "line_items[0][price_data][product_data][name]",
    (input.packId === "advertise"
      ? "Uber Tradies Annual Unlimited Lead Pack ($1,200 + GST / 12 months)"
      : yearlyLeadPack
        ? `Uber Tradies ${input.packName} (${input.credits} credit${input.credits === 1 ? "" : "s"} / 12 months)`
        : `Uber Tradies ${input.packName} credit pack (${input.credits} credit${input.credits === 1 ? "" : "s"})`
    ).slice(0, 120),
  );
  body.set("integration_identifier", `ubertradies_credits_${randomLetters(8)}`);
  return stripeRequest<StripeSession>("/checkout/sessions", body, `credits-${input.purchaseId}`);
}

export async function createCheckoutSession(input: {
  paymentId: string;
  jobId: string;
  quoteId: string;
  title: string;
  amountCents: number;
  currency: string;
  origin?: string;
}): Promise<StripeSession> {
  const origin = input.origin || appOrigin();
  const currency = input.currency.trim().toLowerCase();
  if (!/^[a-z]{3}$/.test(currency)) {
    throw new Error("Checkout currency is invalid.");
  }
  const body = new URLSearchParams();
  body.set("mode", "payment");
  body.set("success_url", `${origin}/jobs/${input.jobId}?session_id={CHECKOUT_SESSION_ID}`);
  body.set("cancel_url", `${origin}/jobs/${input.jobId}?payment=cancelled`);
  body.set("client_reference_id", input.paymentId);
  body.set("metadata[payment_id]", input.paymentId);
  body.set("metadata[job_id]", input.jobId);
  body.set("metadata[quote_id]", input.quoteId);
  body.set("line_items[0][quantity]", "1");
  body.set("line_items[0][price_data][currency]", currency);
  body.set("line_items[0][price_data][unit_amount]", String(input.amountCents));
  body.set("line_items[0][price_data][product_data][name]", input.title.slice(0, 120));
  body.set("integration_identifier", `ubertradies_checkout_${randomLetters(8)}`);
  return stripeRequest<StripeSession>("/checkout/sessions", body, `checkout-${input.paymentId}`);
}

function randomLetters(length: number): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz";
  const bytes = randomBytes(length);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

export async function expireCheckoutSession(sessionId: string): Promise<boolean> {
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return false;
  try {
    await stripeRequest<StripeSession>(`/checkout/sessions/${sessionId}/expire`, new URLSearchParams());
    return true;
  } catch {
    try {
      const session = await retrieveCheckoutSession(sessionId);
      return session.status !== "open";
    } catch {
      return false;
    }
  }
}

export async function retrieveCheckoutSession(sessionId: string): Promise<StripeSession> {
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
    throw new Error("Invalid checkout session.");
  }
  return stripeRequest<StripeSession>(`/checkout/sessions/${sessionId}`);
}

export async function retrieveSubscription(subscriptionId: string): Promise<StripeSubscription> {
  if (!/^sub_[A-Za-z0-9]+$/.test(subscriptionId)) {
    throw new Error("Invalid subscription.");
  }
  return stripeRequest<StripeSubscription>(
    `/subscriptions/${subscriptionId}?expand[]=items.data.price&expand[]=items.data.price.product`,
  );
}

export async function cancelStripeSubscription(subscriptionId: string): Promise<void> {
  if (!/^sub_[A-Za-z0-9]+$/.test(subscriptionId)) return;
  const key = stripeSecretKey();
  if (!key.startsWith("sk_") && !key.startsWith("rk_")) return;
  try {
    await fetch(`${STRIPE_API}/subscriptions/${subscriptionId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${key}` },
    });
  } catch {
    // A missing or already cancelled subscription cannot create a second local plan.
  }
}

export async function retrieveInvoice(invoiceId: string): Promise<StripeInvoice> {
  if (!/^in_[A-Za-z0-9]+$/.test(invoiceId)) {
    throw new Error("Invalid invoice.");
  }
  return stripeRequest<StripeInvoice>(`/invoices/${invoiceId}`);
}

export async function createSubscriptionCheckoutSession(input: {
  userId: string;
  planId: string;
  planName: string;
  amountCents: number;
  currency: string;
  origin?: string;
  customerId?: string | null;
  customerEmail?: string | null;
  priceId?: string;
  baseAmountAud?: number;
  fxRate?: number;
  fxAsOf?: string;
}): Promise<StripeSession> {
  const origin = input.origin || appOrigin();
  const currency = input.currency.trim().toLowerCase();
  if (!/^[a-z]{3}$/.test(currency)) {
    throw new Error("Checkout currency is invalid.");
  }
  const body = new URLSearchParams();
  body.set("mode", "subscription");
  body.set("success_url", `${origin}/payments?subscription_session_id={CHECKOUT_SESSION_ID}`);
  body.set("cancel_url", `${origin}/payments?checkout=cancelled`);
  body.set("client_reference_id", input.userId);
  body.set("metadata[kind]", "tradie_subscription");
  body.set("metadata[user_id]", input.userId);
  body.set("metadata[plan_id]", input.planId);
  body.set("metadata[base_currency]", "AUD");
  if (input.baseAmountAud != null) body.set("metadata[base_amount_aud]", String(input.baseAmountAud));
  if (input.fxRate != null) body.set("metadata[fx_rate]", String(input.fxRate));
  if (input.fxAsOf) body.set("metadata[fx_as_of]", input.fxAsOf);
  body.set("subscription_data[metadata][kind]", "tradie_subscription");
  body.set("subscription_data[metadata][user_id]", input.userId);
  body.set("subscription_data[metadata][plan_id]", input.planId);
  if (input.customerId && /^cus_[A-Za-z0-9]+$/.test(input.customerId)) {
    body.set("customer", input.customerId);
  } else if (input.customerEmail) {
    body.set("customer_email", input.customerEmail);
  }
  body.set("line_items[0][quantity]", "1");
  if (input.priceId && /^price_[A-Za-z0-9]+$/.test(input.priceId)) {
    body.set("line_items[0][price]", input.priceId);
  } else {
    body.set("line_items[0][price_data][currency]", currency);
    body.set("line_items[0][price_data][unit_amount]", String(input.amountCents));
    body.set("line_items[0][price_data][recurring][interval]", "month");
    body.set(
      "line_items[0][price_data][product_data][name]",
      `Uber Tradies ${input.planName} monthly plan`.slice(0, 120),
    );
    body.set("line_items[0][price_data][product_data][metadata][plan_id]", input.planId);
  }
  body.set("integration_identifier", `ubertradies_subs_${randomLetters(8)}`);
  return stripeRequest<StripeSession>("/checkout/sessions", body, `subs-${input.userId}-${input.planId}-${Date.now()}`);
}

export async function createBillingPortalSession(input: {
  customerId: string;
  origin?: string;
}): Promise<StripePortalSession> {
  if (!/^cus_[A-Za-z0-9]+$/.test(input.customerId)) {
    throw new Error("Invalid Stripe customer.");
  }
  const origin = input.origin || appOrigin();
  const body = new URLSearchParams();
  body.set("customer", input.customerId);
  body.set("return_url", `${origin}/dashboard`);
  return stripeRequest<StripePortalSession>("/billing_portal/sessions", body);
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
