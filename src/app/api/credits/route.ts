import { optionalUser } from "@/lib/api";
import { getCreditBalance, hasBusinessAdvertising, hasPaidCreditPack, listRecentLedger } from "@/lib/credit-ledger";
import { ADVERTISING_PLAN, CREDIT_PACKS, FEE_TIERS } from "@/lib/credits";
import { stripeConfigured, stripeWebhookConfigured } from "@/lib/stripe";
import { jsonOk } from "@/lib/validate";

export async function GET() {
  const user = await optionalUser();
  const packs = CREDIT_PACKS;
  const feeTiers = FEE_TIERS;
  const stripeReady = stripeConfigured();
  const webhookReady = stripeWebhookConfigured();

  if (!user) {
    return jsonOk({
      signedIn: false,
      paidPack: false,
      advertising: false,
      advertisingPlan: ADVERTISING_PLAN,
      balance: null,
      ledger: [],
      packs,
      feeTiers,
      stripeReady,
      webhookReady,
    });
  }

  return jsonOk({
    signedIn: true,
    demo: user.is_demo,
    paidPack: user.is_demo ? true : await hasPaidCreditPack(user.id),
    advertising: user.is_demo ? false : await hasBusinessAdvertising(user.id),
    advertisingPlan: ADVERTISING_PLAN,
    balance: user.is_demo ? null : await getCreditBalance(user.id),
    ledger: user.is_demo ? [] : await listRecentLedger(user.id),
    packs,
    feeTiers,
    stripeReady,
    webhookReady,
  });
}
