import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FINANCE_REFERRAL_NOTICE,
  INSURANCE_REFERRAL_NOTICE,
  isReferralKind,
  isReferralSide,
  referralKindLabel,
  REFERRAL_COMMISSION_NOTICE,
} from "./referrals.ts";

describe("Insurance and finance referrals", () => {
  it("accepts the referral kinds and sides used on the site", () => {
    assert.equal(isReferralKind("public_liability"), true);
    assert.equal(isReferralKind("hbcf"), true);
    assert.equal(isReferralKind("finance"), true);
    assert.equal(isReferralKind("job"), false);
    assert.equal(isReferralSide("client"), true);
    assert.equal(isReferralSide("contractor"), true);
    assert.equal(referralKindLabel("hbcf"), "HBCF insurance");
    assert.match(REFERRAL_COMMISSION_NOTICE, /commission/);
    assert.match(REFERRAL_COMMISSION_NOTICE, /does not take a commission on the job/);
    assert.match(INSURANCE_REFERRAL_NOTICE, /any country/);
    assert.match(FINANCE_REFERRAL_NOTICE, /anywhere in the world/);
  });
});
