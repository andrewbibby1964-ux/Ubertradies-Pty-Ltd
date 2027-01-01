import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { reminderDayDue } from "./credential-expiry.ts";
import { contentDisposition, detectDocumentType, parseExpiryDate } from "./tradie-documents.ts";
import { formatResponseHours, publicRatingVisible, publicResponseTimeVisible } from "./provider-stats.ts";
import { OPERATOR } from "./entity.ts";
import { badgeImpliesFullyVerified, verificationBadgeState } from "./verification-badges.ts";

const register = readFileSync(new URL("../app/register/page.tsx", import.meta.url), "utf8");
const registerApi = readFileSync(new URL("../app/api/auth/register/route.ts", import.meta.url), "utf8");
const reviews = readFileSync(new URL("../app/api/jobs/[id]/reviews/route.ts", import.meta.url), "utf8");
const documents = readFileSync(new URL("../app/api/tradie/documents/route.ts", import.meta.url), "utf8");
const documentFile = readFileSync(new URL("../app/api/tradie/documents/[id]/route.ts", import.meta.url), "utf8");
const adminReview = readFileSync(new URL("../components/AdminTradieReview.tsx", import.meta.url), "utf8");
const expiry = readFileSync(new URL("./credential-expiry.ts", import.meta.url), "utf8");
const badges = readFileSync(new URL("../components/TrustBadges.tsx", import.meta.url), "utf8");
const profile = readFileSync(new URL("../app/tradies/[id]/page.tsx", import.meta.url), "utf8");

describe("Verification, documents, profiles, and short tradie registration", () => {
  it("keeps ABN-only checks from looking fully verified", () => {
    const state = verificationBadgeState({
      abn: OPERATOR.abn,
      abnChecked: true,
      verificationStatus: "Compliance Checked",
    });
    assert.equal(state.abnChecked, true);
    assert.equal(state.licenceChecked, false);
    assert.equal(state.insuranceChecked, false);
    assert.equal(state.identityChecked, false);
    assert.equal(badgeImpliesFullyVerified(state), false);
    assert.match(badges, /badgeInsuranceChecked/);
    assert.match(badges, /badgeIdentityChecked/);
    assert.doesNotMatch(badges, /fully verified/i);
  });

  it("accepts private PDF or image evidence and dated expiry values", () => {
    assert.equal(detectDocumentType(Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d])), "application/pdf");
    assert.equal(parseExpiryDate("2027-06-01"), "2027-06-01");
    assert.equal(parseExpiryDate("01/06/2027"), null);
    assert.equal(parseExpiryDate("2028-02-29"), "2028-02-29");
    for (const impossible of ["2027-02-30", "2027-02-29", "2027-13-01", "0000-01-01"]) {
      assert.equal(parseExpiryDate(impossible), null, impossible);
    }
    assert.match(documents, /insurance/);
    assert.match(documents, /qualification/);
    assert.match(documents, /identity/);
    assert.match(documentFile, /Sign in required/);
    assert.match(documentFile, /Document not found/);
    assert.match(documentFile, /private, no-store/);
    assert.match(documentFile, /isOperator/);
    assert.match(contentDisposition("保险.pdf"), /filename\*=UTF-8''/);
    assert.match(contentDisposition("保险.pdf"), /filename="/);
  });

  it("hides thin public stats and reminds before expiry", () => {
    assert.equal(publicRatingVisible(0), false);
    assert.equal(publicRatingVisible(1), true);
    assert.equal(publicResponseTimeVisible(2), false);
    assert.equal(publicResponseTimeVisible(3), true);
    assert.equal(formatResponseHours(0.4), "under 1 hour");
    assert.equal(reminderDayDue(30), 30);
    assert.equal(reminderDayDue(7), 7);
    assert.equal(reminderDayDue(3), 7);
    assert.equal(reminderDayDue(31), null);
    assert.match(profile, /loadProviderPublicStats/);
    assert.match(profile, /publicRatingVisible/);
    assert.match(adminReview, /Uploaded evidence/);
    assert.doesNotMatch(adminReview, /useEffect/);
    assert.match(expiry, /status = 'failed'/);
    // Soonest expiry first, after any reminder that has already failed.
    assert.match(expiry, /order by exists \([^;]*r\.status = 'failed'\s+\), docs\.expiry_date, p\.id`/);
    assert.match(expiry, /date_trunc\('day', now\(\)\)/);
  });

  it("starts tradie registration with the short business details and keeps reviews for engaged customers", () => {
    assert.match(register, /tradieStartLead/);
    assert.match(register, /businessName/);
    assert.match(register, /name="abn"/);
    assert.match(register, /name="bio"/);
    assert.match(registerApi, /listing_status, setup_pending/);
    assert.match(reviews, /Reviews are available after the customer confirms the job is completed/);
    assert.match(reviews, /job.customer_id === user.id/);
  });
});
