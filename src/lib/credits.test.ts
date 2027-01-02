import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ADVERTISING_PLAN,
  CREDIT_PACKS,
  YEARLY_LEAD_PACKS,
  canonicalCreditPackId,
  isCheckoutProductId,
  FEE_TIERS,
  advertisingAmountCents,
  formatCreditMoney,
  jobPostCredits,
  decayedLeadUnlockCredits,
  leadCreditLabel,
  leadUnlockCredits,
  discountedLeadUnlockCredits,
  applyLeadPackBuyerDiscount,
  checkoutBaseAmountAud,
  canReceivePriorityLead,
  leadIsInPriorityWindow,
  leadUnlockCreditsForJob,
  listingKindForTrade,
  listingModelForTrades,
  packAmountCents,
  providerFeeTier,
} from "./credits.ts";

describe("Credit packs and fee tiers", () => {
  it("publishes pay-per-lead, quote packs, and credit packs in AUD and NZD amounts", () => {
    assert.deepEqual(
      CREDIT_PACKS.map((pack) => [pack.id, pack.credits, pack.amount, pack.group]),
      [
        ["lead", 2, 10, "lead"],
        ["quotes5", 10, 40, "quote"],
        ["quotes15", 30, 105, "quote"],
        ["starter", 1, 5, "credit"],
        ["value", 5, 20, "credit"],
        ["pro", 20, 70, "credit"],
        ["business", 50, 150, "credit"],
        ["enterprise", 200, 500, "credit"],
        ["yearly-lite", 55, 33, "yearly"],
        ["yearly-starter", 155, 88, "yearly"],
        ["yearly-advanced", 310, 220, "yearly"],
        ["yearly-premium", 595, 440, "yearly"],
        ["yearly-platinum", 850, 660, "yearly"],
      ],
    );
    assert.deepEqual(
      YEARLY_LEAD_PACKS.map((pack) => [pack.id, pack.amountExGst, pack.credits, pack.unlimitedPostcodes, pack.durationMonths]),
      [
        ["yearly-lite", 30, 55, true, 12],
        ["yearly-starter", 80, 155, true, 12],
        ["yearly-advanced", 200, 310, true, 12],
        ["yearly-premium", 400, 595, true, 12],
        ["yearly-platinum", 600, 850, true, 12],
      ],
    );
    for (const pack of YEARLY_LEAD_PACKS) {
      assert.doesNotMatch(pack.id, /monthly/i);
      assert.doesNotMatch(pack.name, /month/i);
      assert.equal(pack.group, "yearly");
      assert.equal(pack.durationMonths, 12);
    }
    assert.equal(canonicalCreditPackId("monthly-lite"), "yearly-lite");
    assert.equal(isCheckoutProductId("monthly-lite"), true);
    assert.equal(isCheckoutProductId("yearly-platinum"), true);
    assert.equal(packAmountCents(CREDIT_PACKS.find((pack) => pack.id === "starter")!), 500);
    assert.equal(packAmountCents(CREDIT_PACKS.find((pack) => pack.id === "lead")!), 1000);
    assert.equal(formatCreditMoney(5, "AUD"), "$5");
    assert.match(formatCreditMoney(5, "NZD"), /NZD/);
    assert.match(formatCreditMoney(3.5, "AUD"), /3\.50/);
    assert.equal(ADVERTISING_PLAN.amountExGst, 1200);
    assert.equal(ADVERTISING_PLAN.amount, 1320);
    assert.equal(ADVERTISING_PLAN.durationMonths, 12);
    assert.equal(ADVERTISING_PLAN.unlimitedPostcodes, true);
    assert.equal(ADVERTISING_PLAN.unlimitedServiceRadius, true);
    assert.equal(advertisingAmountCents(), 132000);
  });

  it("makes all job postings free and scales unlock fees by participant tier", () => {
    assert.equal(jobPostCredits(), 0);
    for (const id of ["customer", "organisation"]) {
      const tier = FEE_TIERS.find((item) => item.id === id);
      assert.equal(tier?.credits, 0);
      assert.equal(tier?.unitAmount, 0);
    }
    assert.equal(FEE_TIERS.length, 5);
    assert.equal(listingKindForTrade("plumbing"), "job");
    assert.equal(listingKindForTrade("teaching"), "training");
    assert.equal(listingKindForTrade("plumbing", "tender"), "tender");
    assert.equal(listingKindForTrade("plumbing", "service"), "service");
    assert.equal(listingModelForTrades(["electrical"]), "trade");
    assert.equal(listingModelForTrades(["building"]), "trade");
    assert.equal(listingModelForTrades(["legal-services"]), "directory");
    assert.equal(listingModelForTrades(["medicine"]), "directory");
    assert.equal(listingModelForTrades(["accounting"]), "directory");
    assert.equal(listingModelForTrades(["teaching"]), "directory");
    assert.equal(providerFeeTier(["electrical"]), "tradie");
    assert.equal(leadUnlockCredits(["electrical"]), 2);
    assert.equal(providerFeeTier(["medicine"]), "professional");
    assert.equal(leadUnlockCredits(["legal-services"]), 4);
    assert.equal(providerFeeTier(["teaching"]), "educator");
    assert.equal(leadUnlockCredits(["workplace-training"]), 6);
  });

  it("drops unquoted lead prices by 1 credit per full day after day 7 until the lead is free", () => {
    const postedAt = "2026-12-01T00:00:00.000Z";
    const atDay = (day: number) => new Date(Date.parse(postedAt) + day * 24 * 60 * 60 * 1000);

    for (const day of [0, 1, 6, 7]) {
      assert.equal(
        decayedLeadUnlockCredits({ baseCredits: 2, postedAt, quoteCount: 0, now: atDay(day) }),
        2,
      );
    }
    assert.equal(decayedLeadUnlockCredits({ baseCredits: 2, postedAt, quoteCount: 0, now: atDay(8) }), 1);
    assert.equal(decayedLeadUnlockCredits({ baseCredits: 2, postedAt, quoteCount: 0, now: atDay(9) }), 0);
    assert.equal(decayedLeadUnlockCredits({ baseCredits: 2, postedAt, quoteCount: 0, now: atDay(12) }), 0);

    assert.equal(decayedLeadUnlockCredits({ baseCredits: 4, postedAt, quoteCount: 0, now: atDay(7) }), 4);
    assert.equal(decayedLeadUnlockCredits({ baseCredits: 4, postedAt, quoteCount: 0, now: atDay(8) }), 3);
    assert.equal(decayedLeadUnlockCredits({ baseCredits: 4, postedAt, quoteCount: 0, now: atDay(9) }), 2);
    assert.equal(decayedLeadUnlockCredits({ baseCredits: 4, postedAt, quoteCount: 0, now: atDay(10) }), 1);
    assert.equal(decayedLeadUnlockCredits({ baseCredits: 4, postedAt, quoteCount: 0, now: atDay(11) }), 0);

    assert.equal(decayedLeadUnlockCredits({ baseCredits: 6, postedAt, quoteCount: 0, now: atDay(8) }), 5);
    assert.equal(decayedLeadUnlockCredits({ baseCredits: 6, postedAt, quoteCount: 0, now: atDay(13) }), 0);
    assert.equal(leadCreditLabel(0), "Free lead");
    assert.equal(leadCreditLabel(1), "1 credit");
  });

  it("keeps standard lead pricing after the first quote, even when the job is older than a week", () => {
    const postedAt = "2026-12-01T00:00:00.000Z";
    const dayTwelve = new Date(Date.parse(postedAt) + 12 * 24 * 60 * 60 * 1000);
    assert.equal(decayedLeadUnlockCredits({ baseCredits: 2, postedAt, quoteCount: 1, now: dayTwelve }), 2);
    assert.equal(decayedLeadUnlockCredits({ baseCredits: 4, postedAt, quoteCount: 2, now: dayTwelve }), 4);
    assert.equal(
      leadUnlockCreditsForJob(["electrical"], { created_at: postedAt, quote_count: 1, is_sample: false }, dayTwelve),
      2,
    );
    assert.equal(
      leadUnlockCreditsForJob(["legal-services"], { created_at: postedAt, quote_count: 0, is_sample: false }, dayTwelve),
      0,
    );
    assert.equal(
      leadUnlockCreditsForJob(["electrical"], { created_at: postedAt, quote_count: 0, is_sample: true }, dayTwelve),
      0,
    );
  });

  it("holds new leads for lead-credit-pack providers for the first 30 minutes", () => {
    const postedAt = "2026-12-25T00:00:00.000Z";
    const atMinute = (minutes: number) => new Date(Date.parse(postedAt) + minutes * 60 * 1000);
    assert.equal(leadIsInPriorityWindow(postedAt, atMinute(0)), true);
    assert.equal(leadIsInPriorityWindow(postedAt, atMinute(29)), true);
    assert.equal(leadIsInPriorityWindow(postedAt, atMinute(30)), false);
    assert.equal(
      canReceivePriorityLead({ createdAt: postedAt, holdsLeadCreditPack: true, now: atMinute(5) }),
      true,
    );
    assert.equal(
      canReceivePriorityLead({ createdAt: postedAt, holdsLeadCreditPack: false, now: atMinute(5) }),
      false,
    );
    assert.equal(
      canReceivePriorityLead({ createdAt: postedAt, holdsLeadCreditPack: false, now: atMinute(30) }),
      true,
    );
    assert.equal(
      canReceivePriorityLead({ createdAt: postedAt, isSample: true, holdsLeadCreditPack: false, now: atMinute(5) }),
      true,
    );
  });

  it("gives lead-pack buyers 10% off advertised pay-per-lead prices", () => {
    assert.equal(applyLeadPackBuyerDiscount(10), 9);
    assert.equal(applyLeadPackBuyerDiscount(4), 3.6);
    assert.equal(applyLeadPackBuyerDiscount(18), 16.2);
    assert.equal(discountedLeadUnlockCredits(2, true), 1.8);
    assert.equal(discountedLeadUnlockCredits(2, false), 2);
    assert.equal(discountedLeadUnlockCredits(0, true), 0);
    assert.equal(
      leadUnlockCreditsForJob(
        ["electrical"],
        { created_at: "2026-12-25T00:00:00.000Z", quote_count: 0 },
        new Date("2026-12-26T00:00:00.000Z"),
        true,
      ),
      1.8,
    );
    const leadPack = CREDIT_PACKS.find((pack) => pack.id === "lead")!;
    assert.equal(checkoutBaseAmountAud(leadPack, true), 9);
    assert.equal(checkoutBaseAmountAud(leadPack, false), 10);
  });
});
