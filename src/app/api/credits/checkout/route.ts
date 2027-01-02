import { clientIp, rateLimit, readJson, TOO_MANY_REQUESTS, withUser } from "@/lib/api";
import {
  attachPurchaseSession,
  cancelPendingPurchase,
  confirmCreditCheckoutSession,
  createPendingPurchase,
  getPurchaseBySession,
  hasLeadCreditPack,
} from "@/lib/credit-ledger";
import {
  ADVERTISING_PLAN,
  checkoutBaseAmountAud,
  creditPack,
  canonicalCreditPackId,
  isCheckoutProductId,
  isCreditCurrency,
  stripeCurrency,
} from "@/lib/credits";
import { convertAudAmount } from "@/lib/fx/convert";
import { getDailyFxRates } from "@/lib/fx/rates";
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
    const ip = clientIp(request);
    if (!(await rateLimit(`credits-checkout:${user.id}`, 8, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (!(await rateLimit(`credits-checkout-ip:${ip}`, 12, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (user.is_demo) {
      return jsonError("Sample and demo accounts are never charged.", 400);
    }
    if (!stripeConfigured()) {
      return jsonError(stripeUnavailableMessage(), 503);
    }

    const body = await readJson(request);
    const requestedPackId = typeof body?.packId === "string" ? body.packId : "";
    const packId = canonicalCreditPackId(requestedPackId);
    const currencyRaw = typeof body?.currency === "string" ? body.currency.toUpperCase() : "AUD";
    if (!isCheckoutProductId(packId)) return jsonError("Choose a credit pack or business advertising.");
    if (!isCreditCurrency(currencyRaw)) return jsonError("Choose a Stripe-supported payment currency.");

    const advertising = packId === ADVERTISING_PLAN.id;
    const pack = advertising ? null : creditPack(packId);
    if (!advertising && !pack) return jsonError("Choose a credit pack.");

    const fx = await getDailyFxRates();
    const purchase = await createPendingPurchase({
      userId: user.id,
      packId,
      currency: currencyRaw,
      fx,
    });

    if (purchase.stripe_session_id) {
      try {
        const existing = await retrieveCheckoutSession(purchase.stripe_session_id);
        if (existing.payment_status === "paid") {
          await confirmCreditCheckoutSession(existing.id, user.id);
          return jsonError("This credit pack is already paid.", 409);
        }
        if (
          existing.status === "open" &&
          existing.url &&
          existing.currency === stripeCurrency(currencyRaw) &&
          existing.amount_total === purchase.amount_cents
        ) {
          return jsonOk({ url: existing.url, purchaseId: purchase.id, reused: true });
        }
      } catch {
        // Replace a session Stripe can no longer open.
      }
      await expireCheckoutSession(purchase.stripe_session_id);
    }

    const holdsLeadCreditPack = advertising ? false : await hasLeadCreditPack(user.id);
    const quote = convertAudAmount(
      advertising ? ADVERTISING_PLAN.amount : checkoutBaseAmountAud(pack!, holdsLeadCreditPack),
      currencyRaw,
      fx,
    );
    let session;
    try {
      session = await createCreditCheckoutSession({
        purchaseId: purchase.id,
        packId,
        packName: advertising ? ADVERTISING_PLAN.name : pack!.name,
        credits: advertising ? 0 : pack!.credits,
        amountCents: quote.stripeAmount,
        currency: stripeCurrency(currencyRaw),
        origin: appOrigin(request),
        baseAmountAud: quote.baseAmount,
        fxRate: quote.rate,
        fxAsOf: quote.asOf,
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
