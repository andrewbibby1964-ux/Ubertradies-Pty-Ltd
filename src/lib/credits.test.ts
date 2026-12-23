import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ADVERTISING_PLAN,
  CREDIT_PACKS,
  FEE_TIERS,
  advertisingAmountCents,
  formatCreditMoney,
  jobPostCredits,
  decayedLeadUnlockCredits,
  leadCreditLabel,
  leadUnlockCredits,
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
      ],
    );
    assert.equal(packAmountCents(CREDIT_PACKS.find((pack) => pack.id === "starter")!), 500);
    assert.equal(packAmountCents(CREDIT_PACKS.find((pack) => pack.id === "lead")!), 1000);
    assert.equal(formatCreditMoney(5, "AUD"), "$5");
    assert.match(formatCreditMoney(5, "NZD"), /NZD/);
    assert.match(formatCreditMoney(3.5, "AUD"), /3\.50/);
    assert.equal(ADVERTISING_PLAN.amountExGst, 1200);
    assert.equal(ADVERTISING_PLAN.amount, 1320);
    assert.equal(advertisingAmountCents(), 132000);
  });

  it("scales posting and unlock fees by participant tier", () => {
    assert.equal(FEE_TIERS.length, 5);
    assert.equal(jobPostCredits("job"), 1);
    assert.equal(jobPostCredits("training"), 6);
    assert.equal(jobPostCredits("tender"), 10);
    assert.equal(listingKindForTrade("plumbing"), "job");
    assert.equal(listingKindForTrade("teaching"), "training");
    assert.equal(listingKindForTrade("plumbing", "tender"), "tender");
    assert.equal(listingKindForTrade("plumbing", "service"), "service");
    assert.equal(jobPostCredits("service"), 1);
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
});
