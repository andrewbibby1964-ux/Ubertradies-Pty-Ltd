import { optionalUser } from "@/lib/api";
import { hasBusinessAdvertising } from "@/lib/credit-ledger";
import { MONTHLY_PLANS, UNLIMITED_PLAN_LIMITS } from "@/lib/subscription-plans";
import {
  getActiveSubscription,
  getLatestSubscription,
  planLimitsForUser,
  refreshLiveSubscriptionForUser,
} from "@/lib/subscriptions";
import { stripeConfigured, stripeWebhookConfigured } from "@/lib/stripe";
import { jsonOk } from "@/lib/validate";

export async function GET() {
  const user = await optionalUser();
  const stripeReady = stripeConfigured();
  const webhookReady = stripeWebhookConfigured();
  if (!user || user.is_demo) {
    return jsonOk({
      signedIn: Boolean(user),
      demo: Boolean(user?.is_demo),
      plans: MONTHLY_PLANS,
      subscription: null,
      active: false,
      limits: UNLIMITED_PLAN_LIMITS,
      stripeReady,
      webhookReady,
    });
  }
  const advertising = await hasBusinessAdvertising(user.id);
  await refreshLiveSubscriptionForUser(user.id);
  const active = await getActiveSubscription(user.id);
  const latest = active ?? (await getLatestSubscription(user.id));
  return jsonOk({
    signedIn: true,
    demo: false,
    plans: MONTHLY_PLANS,
    advertising,
    subscription: latest,
    active: Boolean(active),
    limits: await planLimitsForUser(user.id, advertising),
    stripeReady,
    webhookReady,
  });
}
