import { TRADES } from "./constants";
import { formatConvertedMoney } from "./fx/convert";
import {
  BASE_CURRENCY,
  STRIPE_CURRENCIES,
  isStripeCurrency,
  normalizeCurrency,
  stripeCurrencyCode,
  type StripeCurrency,
} from "./fx/currencies";

const TRAINING_SLUGS = [
  "nurse-education",
  "trade-education",
  "teaching",
  "english-teaching",
  "tutoring",
  "workplace-training",
  "other-training",
] as const;

export const CREDIT_CURRENCIES = STRIPE_CURRENCIES;
export type CreditCurrency = StripeCurrency;
export const BASE_CREDIT_CURRENCY = BASE_CURRENCY;

export const CREDIT_PACKS = [
  { id: "lead", name: "Pay per lead", credits: 2, amount: 10, perCredit: 5, group: "lead" },
  { id: "quotes5", name: "5-quote pack", credits: 10, amount: 40, perCredit: 4, group: "quote" },
  { id: "quotes15", name: "15-quote pack", credits: 30, amount: 105, perCredit: 3.5, group: "quote" },
  { id: "starter", name: "Starter", credits: 1, amount: 5, perCredit: 5, group: "credit" },
  { id: "value", name: "Value", credits: 5, amount: 20, perCredit: 4, group: "credit" },
  { id: "pro", name: "Pro", credits: 20, amount: 70, perCredit: 3.5, group: "credit" },
  { id: "business", name: "Business", credits: 50, amount: 150, perCredit: 3, group: "credit" },
  { id: "enterprise", name: "Enterprise / Institutional", credits: 200, amount: 500, perCredit: 2.5, group: "credit" },
] as const;

export type CreditPackId = (typeof CREDIT_PACKS)[number]["id"];
export type CreditPack = (typeof CREDIT_PACKS)[number];

export const ADVERTISING_PLAN = {
  id: "advertise",
  name: "Business advertising",
  amountExGst: 1200,
  gstRate: 0.1,
  amount: 1320,
} as const;

export type CheckoutProductId = CreditPackId | typeof ADVERTISING_PLAN.id;

export const LISTING_KINDS = ["job", "service", "training", "tender"] as const;
export type ListingKind = (typeof LISTING_KINDS)[number];

export const FEE_TIERS = [
  {
    id: "customer",
    label: "Customers / Job Posters",
    credits: 1,
    unitAmount: 5,
    action: "Post a live job",
  },
  {
    id: "tradie",
    label: "Tradies & Skilled Workers",
    credits: 2,
    unitAmount: 10,
    action: "Lead unlock / quote submission on a live job",
  },
  {
    id: "professional",
    label: "Licensed Professionals & Specialists",
    credits: 4,
    unitAmount: 20,
    action: "Directory enquiry connection, including doctors, medical, legal, engineering, and accounting",
  },
  {
    id: "educator",
    label: "Educators, Trainers & RTOs",
    credits: 6,
    unitAmount: 30,
    action: "Directory listing connection, or a training enquiry",
  },
  {
    id: "organisation",
    label: "Corporations, Institutions & Government Organisations",
    credits: 10,
    unitAmount: 50,
    action: "Tender, institutional posting, or bulk workforce listing",
  },
] as const;

export type FeeTierId = (typeof FEE_TIERS)[number]["id"];

const PROFESSIONAL_SLUGS = new Set<string>([
  "nursing",
  "medicine",
  "allied-health",
  "engineering",
  "architecture-design",
  "surveying",
  "legal-services",
  "accounting",
  "consulting",
  "insurance-broking",
  "insurer",
  "money-broking",
  "lending",
  "financial-services",
  "ndis-coordination",
  "ndis-plan-management",
  "ndis-allied-health",
]);

const TRAINING_SLUG_SET = new Set<string>(TRAINING_SLUGS);

export function isCreditCurrency(value: string): value is CreditCurrency {
  return isStripeCurrency(value);
}

export function isCreditPackId(value: string): value is CreditPackId {
  return CREDIT_PACKS.some((pack) => pack.id === value);
}

export function isCheckoutProductId(value: string): value is CheckoutProductId {
  return isCreditPackId(value) || value === ADVERTISING_PLAN.id;
}

export function advertisingAmountCents(): number {
  return Math.round(ADVERTISING_PLAN.amount * 100);
}

export function isListingKind(value: string): value is ListingKind {
  return (LISTING_KINDS as readonly string[]).includes(value);
}

export function creditPack(id: string): CreditPack | undefined {
  return CREDIT_PACKS.find((pack) => pack.id === id);
}

export function packAmountCents(pack: CreditPack): number {
  return Math.round(pack.amount * 100);
}

export function stripeCurrency(currency: CreditCurrency | string): string {
  return stripeCurrencyCode(currency);
}

export function formatCreditMoney(
  amount: number,
  currency: CreditCurrency | string = "AUD",
  rates?: Record<string, number>,
): string {
  return formatConvertedMoney(amount, normalizeCurrency(currency), "en-AU", rates);
}

export function listingKindForTrade(trade: string, requested?: string | null): ListingKind {
  if (requested && isListingKind(requested)) {
    if (requested === "tender") return "tender";
    if (requested === "training" || TRAINING_SLUG_SET.has(trade)) return "training";
    return requested;
  }
  if (TRAINING_SLUG_SET.has(trade)) return "training";
  return "job";
}

export function jobPostCredits(listingKind: ListingKind): number {
  if (listingKind === "tender") return 10;
  if (listingKind === "training") return 6;
  return 1;
}

export function customerIntentFromSearch(value: string | null | undefined): "quote" | "service" | "contact" | null {
  if (value === "quote" || value === "service" || value === "contact") return value;
  return null;
}

export type ListingModel = "trade" | "directory";

export function listingModelForTrades(trades: readonly string[]): ListingModel {
  const tradeLead = trades.some((slug) => {
    const group = TRADES.find((trade) => trade.slug === slug)?.group;
    return group === "trade" || group === "labour";
  });
  return tradeLead ? "trade" : "directory";
}

export function providerFeeTier(trades: readonly string[]): FeeTierId {
  if (trades.some((trade) => TRAINING_SLUG_SET.has(trade))) return "educator";
  if (trades.some((trade) => PROFESSIONAL_SLUGS.has(trade))) return "professional";
  return "tradie";
}

export function leadUnlockCredits(trades: readonly string[]): number {
  const tier = providerFeeTier(trades);
  return FEE_TIERS.find((item) => item.id === tier)?.credits ?? 2;
}

export const LEAD_PRICE_DECAY_AFTER_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

export function fullDaysSince(postedAt: string | Date, now: Date = new Date()): number {
  const posted = postedAt instanceof Date ? postedAt : new Date(postedAt);
  const elapsed = now.getTime() - posted.getTime();
  if (!Number.isFinite(elapsed) || elapsed < 0) return 0;
  return Math.floor(elapsed / DAY_MS);
}

export function decayedLeadUnlockCredits(input: {
  baseCredits: number;
  postedAt: string | Date;
  quoteCount: number;
  isSample?: boolean;
  now?: Date;
}): number {
  if (input.isSample) return 0;
  const base = Math.max(0, Math.floor(input.baseCredits));
  if (input.quoteCount > 0) return base;
  const days = fullDaysSince(input.postedAt, input.now ?? new Date());
  if (days <= LEAD_PRICE_DECAY_AFTER_DAYS) return base;
  return Math.max(0, base - (days - LEAD_PRICE_DECAY_AFTER_DAYS));
}

export function leadUnlockCreditsForJob(
  trades: readonly string[],
  job: { created_at: string | Date; quote_count?: number | null; is_sample?: boolean },
  now?: Date,
): number {
  return decayedLeadUnlockCredits({
    baseCredits: leadUnlockCredits(trades),
    postedAt: job.created_at,
    quoteCount: job.quote_count ?? 0,
    isSample: job.is_sample,
    now,
  });
}

export function leadCreditLabel(credits: number): string {
  if (credits <= 0) return "Free lead";
  return `${credits} credit${credits === 1 ? "" : "s"}`;
}

export function feeTierLabel(tier: FeeTierId): string {
  return FEE_TIERS.find((item) => item.id === tier)?.label ?? tier;
}

export function isTrainingTrade(slug: string): boolean {
  return TRAINING_SLUG_SET.has(slug);
}
