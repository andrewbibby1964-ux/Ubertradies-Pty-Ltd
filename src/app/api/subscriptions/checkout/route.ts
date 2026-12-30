import { withRole, readJson } from "@/lib/api";
import { convertAudAmount } from "@/lib/fx/convert";
import { getDailyFxRates } from "@/lib/fx/rates";
import {
  isCreditCurrency,
  stripeCurrency,
} from "@/lib/credits";
import {
  appOrigin,
  createSubscriptionCheckoutSession,
  expireCheckoutSession,
  retrieveCheckoutSession,
  stripeConfigured,
  stripeUnavailableMessage,
} from "@/lib/stripe";
import { isMonthlyPlanId, monthlyPlan, monthlyPlanAmountCents, stripePriceIdForPlan } from "@/lib/subscription-plans";
import {
  attachSubscriptionCheckoutSession,
  cancelIncompleteSubscription,
  startSubscriptionCheckout,
  stripeCustomerIdForUser,
  syncSubscriptionCheckoutSession,
} from "@/lib/subscriptions";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  return withRole(["tradie"], async (user) => {
    if (user.is_demo) {
      return jsonError("Sample and demo accounts are never charged.", 400);
    }
    if (!stripeConfigured()) {
      return jsonError(stripeUnavailableMessage(), 503);
    }

    const body = await readJson(request);
    const planId = typeof body?.planId === "string" ? body.planId : "";
    const currencyRaw = typeof body?.currency === "string" ? body.currency.toUpperCase() : "AUD";
    if (!isMonthlyPlanId(planId)) return jsonError("Choose a monthly plan.");
    if (!isCreditCurrency(currencyRaw)) return jsonError("Choose a Stripe-supported payment currency.");

    const plan = monthlyPlan(planId);
    if (!plan) return jsonError("Choose a monthly plan.");

    let checkoutRow;
    let previousSessionId: string | null = null;
    try {
      const started = await startSubscriptionCheckout({ userId: user.id, planId });
      checkoutRow = started.row;
      previousSessionId = started.previousSessionId;
    } catch (error) {
      return jsonError(error instanceof Error ? error.message : "Could not start plan checkout.", 409);
    }

    if (previousSessionId) {
      try {
        const previous = await retrieveCheckoutSession(previousSessionId);
        if (previous.status === "complete" || previous.payment_status === "paid") {
          await syncSubscriptionCheckoutSession(previous.id, user.id);
          await cancelIncompleteSubscription(checkoutRow.id);
          return jsonError("This monthly plan checkout is already paid. Refresh Manage plan.", 409);
        }
      } catch {
        // Expire the previous session below if Stripe can no longer open it.
      }
      await expireCheckoutSession(previousSessionId);
    }

    const priceId = stripePriceIdForPlan(plan);
    const fx = await getDailyFxRates();
    const quote = convertAudAmount(plan.amount, currencyRaw, fx);
    try {
      const session = await createSubscriptionCheckoutSession({
        userId: user.id,
        planId: plan.id,
        planName: plan.name,
        amountCents: priceId ? monthlyPlanAmountCents(plan) : quote.stripeAmount,
        currency: stripeCurrency(currencyRaw),
        origin: appOrigin(request),
        customerId: await stripeCustomerIdForUser(user.id),
        customerEmail: user.email,
        priceId: priceId || undefined,
        baseAmountAud: quote.baseAmount,
        fxRate: quote.rate,
        fxAsOf: quote.asOf,
      });
      if (!session.url) {
        await cancelIncompleteSubscription(checkoutRow.id);
        return jsonError("Stripe did not return a checkout link.", 502);
      }
      await attachSubscriptionCheckoutSession(checkoutRow.id, session.id);
      return jsonOk({ url: session.url, planId: plan.id });
    } catch {
      await cancelIncompleteSubscription(checkoutRow.id);
      return jsonError("Could not start Stripe checkout. No charge was taken.", 502);
    }
  });
}
