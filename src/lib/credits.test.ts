import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CREDIT_PACKS,
  FEE_TIERS,
  formatCreditMoney,
  jobPostCredits,
  leadUnlockCredits,
  listingKindForTrade,
  packAmountCents,
  providerFeeTier,
} from "./credits.ts";

describe("Credit packs and fee tiers", () => {
  it("publishes the five credit packs in AUD and NZD amounts", () => {
    assert.deepEqual(
      CREDIT_PACKS.map((pack) => [pack.id, pack.credits, pack.amount]),
      [
        ["starter", 1, 5],
        ["value", 5, 20],
        ["pro", 20, 70],
        ["business", 50, 150],
        ["enterprise", 200, 500],
      ],
    );
    assert.equal(packAmountCents(CREDIT_PACKS[0]!), 500);
    assert.equal(formatCreditMoney(5, "AUD"), "$5");
    assert.match(formatCreditMoney(5, "NZD"), /NZD/);
    assert.match(formatCreditMoney(3.5, "AUD"), /3\.50/);
  });

  it("keeps ordinary job requests and quotes free, and charges training and tenders", () => {
    assert.equal(FEE_TIERS.length, 5);
    assert.equal(jobPostCredits("job"), 0);
    assert.equal(jobPostCredits("service"), 0);
    assert.equal(jobPostCredits("training"), 6);
    assert.equal(jobPostCredits("tender"), 10);
    assert.equal(listingKindForTrade("plumbing"), "job");
    assert.equal(listingKindForTrade("teaching"), "training");
    assert.equal(listingKindForTrade("plumbing", "tender"), "tender");
    assert.equal(listingKindForTrade("plumbing", "service"), "service");
    assert.equal(providerFeeTier(["electrical"]), "tradie");
    assert.equal(leadUnlockCredits(["electrical"]), 0);
    assert.equal(providerFeeTier(["medicine"]), "professional");
    assert.equal(leadUnlockCredits(["legal-services"]), 0);
    assert.equal(providerFeeTier(["teaching"]), "educator");
    assert.equal(leadUnlockCredits(["workplace-training"]), 0);
  });
});
