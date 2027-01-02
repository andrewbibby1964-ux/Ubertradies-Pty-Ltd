export const SUBSCRIPTION_GST_RATE = 0.1;

export const MONTHLY_PLAN_IDS = ["starter", "pro", "business"] as const;
export type MonthlyPlanId = (typeof MONTHLY_PLAN_IDS)[number];

/** New monthly-plan checkouts are closed. Existing subscribers keep their current plan until they cancel. */
export const MONTHLY_PLANS_OPEN_FOR_NEW_PURCHASE: boolean = false;
export const MONTHLY_PLAN_CHECKOUT_CLOSED_MESSAGE =
  "Monthly plans are no longer available for new purchases. Existing monthly subscribers can keep their current plan until they cancel. Pay per lead and yearly packs stay available.";

export type MonthlyPlan = {
  id: MonthlyPlanId;
  name: string;
  amountExGst: number;
  amount: number;
  credits: number;
  perCredit: number;
  maxTrades: number;
  maxRegions: number;
  maxAlertRadiusKm: number;
  badge: "pro" | "business" | null;
  placementBoost: number;
  envPriceKey: "STRIPE_PRICE_STARTER" | "STRIPE_PRICE_PRO" | "STRIPE_PRICE_BUSINESS";
};

function withGst(amountExGst: number): number {
  return Math.round(amountExGst * (1 + SUBSCRIPTION_GST_RATE) * 100) / 100;
}

function perCredit(amountExGst: number, credits: number): number {
  return Math.round((amountExGst / credits) * 100) / 100;
}

/**
 * Monthly credit allowances are priced below the best pay-as-you-go pack
 * (Enterprise: 200 credits for A$500 = A$2.50 per credit).
 * A trade lead currently costs 2 credits, so:
 * - Starter 28 credits ≈ 14 trade leads at A$1.75/credit
 * - Pro 64 credits ≈ 32 trade leads at A$1.55/credit
 * - Business 140 credits ≈ 70 trade leads at A$1.42/credit
 */
export const MONTHLY_PLANS: readonly MonthlyPlan[] = [
  {
    id: "starter",
    name: "Starter",
    amountExGst: 49,
    amount: withGst(49),
    credits: 28,
    perCredit: perCredit(49, 28),
    maxTrades: 1,
    maxRegions: 1,
    maxAlertRadiusKm: 25,
    badge: null,
    placementBoost: 0,
    envPriceKey: "STRIPE_PRICE_STARTER",
  },
  {
    id: "pro",
    name: "Pro",
    amountExGst: 99,
    amount: withGst(99),
    credits: 64,
    perCredit: perCredit(99, 64),
    maxTrades: 2,
    maxRegions: 3,
    maxAlertRadiusKm: 50,
    badge: "pro",
    placementBoost: 1,
    envPriceKey: "STRIPE_PRICE_PRO",
  },
  {
    id: "business",
    name: "Business",
    amountExGst: 199,
    amount: withGst(199),
    credits: 140,
    perCredit: perCredit(199, 140),
    maxTrades: 5,
    maxRegions: 8,
    maxAlertRadiusKm: 100,
    badge: "business",
    placementBoost: 2,
    envPriceKey: "STRIPE_PRICE_BUSINESS",
  },
] as const;

export const PAYG_BEST_PER_CREDIT = 2.5;
export const UNUSED_MONTHLY_CREDITS_POLICY = "expire_at_renewal" as const;

export const ACTIVE_SUBSCRIPTION_STATUSES = ["active", "trialing", "past_due"] as const;
export type ActiveSubscriptionStatus = (typeof ACTIVE_SUBSCRIPTION_STATUSES)[number];

export function isMonthlyPlanId(value: string): value is MonthlyPlanId {
  return (MONTHLY_PLAN_IDS as readonly string[]).includes(value);
}

export function monthlyPlan(id: string): MonthlyPlan | undefined {
  return MONTHLY_PLANS.find((plan) => plan.id === id);
}

export function monthlyPlanAmountCents(plan: MonthlyPlan): number {
  return Math.round(plan.amount * 100);
}

export function stripePriceIdForPlan(plan: MonthlyPlan): string {
  return process.env[plan.envPriceKey]?.trim() ?? "";
}

export function isActiveSubscriptionStatus(status: string): status is ActiveSubscriptionStatus {
  return (ACTIVE_SUBSCRIPTION_STATUSES as readonly string[]).includes(status);
}

export type PlanLimits = {
  maxTrades: number | null;
  maxRegions: number | null;
  maxAlertRadiusKm: number | null;
  badge: "pro" | "business" | null;
  placementBoost: number;
};

export const UNLIMITED_PLAN_LIMITS: PlanLimits = {
  maxTrades: null,
  maxRegions: null,
  maxAlertRadiusKm: null,
  badge: null,
  placementBoost: 0,
};

export function limitsForPlan(planId: string | null | undefined, unlimitedPack = false): PlanLimits {
  if (unlimitedPack) {
    return { ...UNLIMITED_PLAN_LIMITS, placementBoost: 3 };
  }
  const plan = planId ? monthlyPlan(planId) : undefined;
  if (!plan) return UNLIMITED_PLAN_LIMITS;
  return {
    maxTrades: plan.maxTrades,
    maxRegions: plan.maxRegions,
    maxAlertRadiusKm: plan.maxAlertRadiusKm,
    badge: plan.badge,
    placementBoost: plan.placementBoost,
  };
}

export function listingExceedsPlanLimits(
  limits: PlanLimits,
  trades: readonly string[],
  regions: readonly string[],
): string | null {
  if (limits.maxTrades != null && trades.length > limits.maxTrades) {
    return `This plan allows ${limits.maxTrades} trade${limits.maxTrades === 1 ? "" : "s"}. Remove extra trades, or upgrade the plan.`;
  }
  if (limits.maxRegions != null && regions.length > limits.maxRegions) {
    return `This plan allows ${limits.maxRegions} service area${limits.maxRegions === 1 ? "" : "s"}. Remove extra areas, or upgrade the plan.`;
  }
  return null;
}

export function clampAlertRadius(radiusKm: number, limits: PlanLimits): number {
  if (limits.maxAlertRadiusKm == null) return radiusKm;
  return Math.min(radiusKm, limits.maxAlertRadiusKm);
}

export function coveredTrades(trades: readonly string[], limits: PlanLimits): string[] {
  if (limits.maxTrades == null) return [...trades];
  return trades.slice(0, limits.maxTrades);
}

export function coveredRegions(regions: readonly string[], limits: PlanLimits): string[] {
  if (limits.maxRegions == null) return [...regions];
  return regions.slice(0, limits.maxRegions);
}

export function planLimitedLocationMatch(
  limits: PlanLimits,
  covered: readonly string[],
  job: { region?: string | null; country?: string | null },
): boolean | null {
  if (limits.maxRegions == null) return null;
  const jobRegion = (job.region ?? "").trim();
  const jobCountry = (job.country ?? "").trim();
  if (jobRegion && covered.includes(jobRegion)) return true;
  if (jobCountry && covered.includes(jobCountry)) return true;
  return false;
}
