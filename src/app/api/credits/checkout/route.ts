import { withUser, readJson } from "@/lib/api";
import {
  attachPurchaseSession,
  cancelPendingPurchase,
  confirmCreditCheckoutSession,
  createPendingPurchase,
  getPurchaseBySession,
} from "@/lib/credit-ledger";
import { creditPack, isCreditCurrency, isCreditPackId, packAmountCents, stripeCurrency } from "@/lib/credits";
import {
  appOrigin,
  createCreditCheckoutSession,
  expireCheckoutSession,
  retrieveCheckoutSession,
  stripeConfigured,
  stripeUnavailableMessage,
} from "@/lib/stripe";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  return withUser(async (user) => {
    if (user.is_demo) {
      return jsonError("Sample and demo accounts are never charged.", 400);
    }
    if (!stripeConfigured()) {
      return jsonError(stripeUnavailableMessage(), 503);
    }

    const body = await readJson(request);
    const packId = typeof body?.packId === "string" ? body.packId : "";
    const currencyRaw = typeof body?.currency === "string" ? body.currency.toUpperCase() : "AUD";
    if (!isCreditPackId(packId)) return jsonError("Choose a credit pack.");
    if (!isCreditCurrency(currencyRaw)) return jsonError("Credit packs are sold in AUD or NZD.");

    const pack = creditPack(packId);
    if (!pack) return jsonError("Choose a credit pack.");

    const purchase = await createPendingPurchase({
      userId: user.id,
      packId: pack.id,
      currency: currencyRaw,
    });

    if (purchase.stripe_session_id) {
      try {
        const existing = await retrieveCheckoutSession(purchase.stripe_session_id);
        if (existing.payment_status === "paid") {
          await confirmCreditCheckoutSession(existing.id, user.id);
          return jsonError("This credit pack is already paid.", 409);
        }
        if (existing.status === "open" && existing.url) {
          return jsonOk({ url: existing.url, purchaseId: purchase.id, reused: true });
        }
      } catch {
        // Replace a session Stripe can no longer open.
      }
      await expireCheckoutSession(purchase.stripe_session_id);
    }

    let session;
    try {
      session = await createCreditCheckoutSession({
        purchaseId: purchase.id,
        packId: pack.id,
        packName: pack.name,
        credits: pack.credits,
        amountCents: packAmountCents(pack),
        currency: stripeCurrency(currencyRaw),
        origin: appOrigin(request),
      });
    } catch {
      await cancelPendingPurchase(purchase.id);
      return jsonError("Could not start Stripe checkout. No charge was taken.", 502);
    }
    if (!session.url) {
      await cancelPendingPurchase(purchase.id);
      return jsonError("Stripe did not return a checkout link.", 502);
    }

    await attachPurchaseSession(purchase.id, session.id);
    const stored = await getPurchaseBySession(session.id);
    return jsonOk({ url: session.url, purchaseId: stored?.id ?? purchase.id, reused: false });
  });
}
