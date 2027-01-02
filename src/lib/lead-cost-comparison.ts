import { CREDIT_PACKS } from "./credits";
import { BENCHMARK_DISCLAIMER, TRADITIONAL_SHARED_LEAD_PLATFORMS } from "./benchmarks";

const PAY_PER_LEAD_PACK = CREDIT_PACKS.find((pack) => pack.id === "lead");

if (!PAY_PER_LEAD_PACK) {
  throw new Error("Missing pay-per-lead credit pack");
}

function sharedLeadAudRange(): string {
  const match = TRADITIONAL_SHARED_LEAD_PLATFORMS.sharedConnection.match(/\$(\d+)[–-]\$(\d+)/);
  if (!match) {
    throw new Error("Shared lead benchmark range missing");
  }
  return `A$${match[1]}–A$${match[2]}`;
}

function membershipAudRange(): string {
  const match = TRADITIONAL_SHARED_LEAD_PLATFORMS.membership.match(/\$(\d+)[–-]\$(\d+)/);
  if (!match) {
    throw new Error("Membership benchmark range missing");
  }
  return `A$${match[1]}–A$${match[2]}`;
}

export const PAY_PER_LEAD_AMOUNT_AUD = PAY_PER_LEAD_PACK.amount;
export const PAY_PER_LEAD_CREDITS = PAY_PER_LEAD_PACK.credits;

export const PAY_PER_LEAD_VS_BIG_LEAD_SITES = `A$${PAY_PER_LEAD_AMOUNT_AUD} per lead (${PAY_PER_LEAD_CREDITS} credits), no monthly membership. Cheaper than the big lead sites, which typically charge ${sharedLeadAudRange()} per shared lead plus monthly fees.`;

export const PAY_PER_LEAD_COMPARISON_BASIS = `Basis: 2026 industry benchmarks list typical memberships of ${membershipAudRange()}/month and about ${sharedLeadAudRange()} per shared connection, ${TRADITIONAL_SHARED_LEAD_PLATFORMS.sharedWith}. ${BENCHMARK_DISCLAIMER}`;
