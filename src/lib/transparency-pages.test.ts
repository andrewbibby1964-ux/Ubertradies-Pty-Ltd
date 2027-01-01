import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { CATEGORY_PAGES } from "./category-pages.ts";
import { en, getDictionary } from "./i18n/dictionaries.ts";
import { LOCALES } from "./i18n/locales.ts";
import { OPERATOR } from "./entity.ts";
import { verificationBadgeState } from "./verification-badges.ts";

const how = readFileSync(new URL("../app/how-it-works/page.tsx", import.meta.url), "utf8");
const grow = readFileSync(new URL("../app/grow/page.tsx", import.meta.url), "utf8");
const verification = readFileSync(new URL("../app/verification/page.tsx", import.meta.url), "utf8");
const footer = readFileSync(new URL("../components/SiteFooter.tsx", import.meta.url), "utf8");
const job = readFileSync(new URL("../app/jobs/new/page.tsx", import.meta.url), "utf8");
const register = readFileSync(new URL("../app/register/page.tsx", import.meta.url), "utf8");

describe("Transparency and category pages", () => {
  it("covers the requested service categories without suburb doorway pages", () => {
    assert.deepEqual(
      CATEGORY_PAGES.map((page) => page.slug),
      ["building", "plumbing", "electrical", "landscaping", "automotive", "professional-services", "personal-services"],
    );
  });

  it("keeps badge claims limited to checks the site actually performs", () => {
    const unverified = verificationBadgeState({ abn: OPERATOR.abn, licenceNumber: "123", verificationStatus: "Unverified" });
    assert.equal(unverified.abnFormatChecked, true);
    assert.equal(unverified.abnChecked, false);
    assert.equal(unverified.licenceDetailsSupplied, true);
    assert.equal(unverified.licenceChecked, false);
    assert.equal(unverified.operatorReviewed, false);
    assert.equal(
      verificationBadgeState({
        abn: OPERATOR.abn,
        licenceNumber: "123",
        verificationStatus: "Compliance Checked",
        licenceChecked: true,
      }).licenceChecked,
      true,
    );
    assert.equal(
      verificationBadgeState({
        abn: OPERATOR.abn,
        verificationStatus: "Compliance Checked",
        abnChecked: true,
      }).insuranceChecked,
      false,
    );
    assert.equal(verificationBadgeState({ licenceNumber: "N/A", licenceChecked: true }).licenceChecked, true);
    assert.equal(verificationBadgeState({ abn: "123", verificationStatus: "Unverified" }).abnFormatChecked, false);
    assert.equal(verificationBadgeState({ licenceNumber: "N/A" }).licenceDetailsSupplied, false);
    assert.equal(verificationBadgeState({ licenceNumber: "not applicable" }).licenceDetailsSupplied, false);
    assert.match(verification, /badgeAbnExplain/);
    assert.match(verification, /badgeLicenceExplain/);
    assert.doesNotMatch(verification, /ABN verified/i);
  });

  it("explains the marketplace in plain English and links the explanations", () => {
    assert.match(how, /plainOperatorBody/);
    assert.match(how, /plainPayBody/);
    assert.match(grow, /growFeesBody/);
    assert.match(grow, /UBERTRADIES|OPERATOR/);
    assert.match(footer, /\/grow/);
    assert.match(footer, /\/verification/);
    assert.match(job, /\/how-it-works/);
    assert.match(register, /\/how-it-works/);
    assert.match(job, /name="urgency"/);
    assert.equal(en.plainPayBody.includes("costs the customer nothing"), true);
    assert.equal(en.growFeesBody.includes("Pricing page"), true);
    assert.doesNotMatch(en.growFeesBody, /not listed on public pages/);
    assert.doesNotMatch(en.growFeesBody, /\$/);
  });

  it("translates the new public explanations in every language", () => {
    const keys = ["homeFindProfessional", "growTitle", "verificationPageTitle", "plainPrivacyBody", "categoryBuildingTitle"] as const;
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        assert.ok(dictionary[key].length > 0, `${locale.code} missing ${key}`);
        if (locale.code !== "en") assert.notEqual(dictionary[key], en[key], `${locale.code} still English for ${key}`);
      }
    }
  });
});
