import type { Role } from "./constants";

export const TRADIE_PRICING_PATHS = [
  "/pricing",
  "/credits",
  "/payments",
  "/benchmarks",
  "/advertise",
] as const;

export type TradiePricingPath = (typeof TRADIE_PRICING_PATHS)[number];

export const TRADIE_PRICING_FAQ_IDS = [
  "yearly-packs",
  "pay-per-lead",
  "credit-decay",
  "currencies",
] as const;

export function canViewTradiePricing(user: { role: Role | string } | null | undefined): boolean {
  return user?.role === "tradie" || user?.role === "admin";
}

export function isTradiePricingPath(pathname: string): boolean {
  return (TRADIE_PRICING_PATHS as readonly string[]).includes(pathname);
}

export function isTradiePricingFaqId(id: string): boolean {
  return (TRADIE_PRICING_FAQ_IDS as readonly string[]).includes(id);
}
