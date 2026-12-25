import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { LEGAL_EFFECTIVE_DATE, PRIVACY_EFFECTIVE_DATE } from "./entity.ts";
import { LOCALES } from "./i18n/locales.ts";
import { en, getDictionary } from "./i18n/dictionaries.ts";
import {
  PRIVACY_CONSENT_CODE,
  PRIVACY_CONSENT_ERROR,
  isPrivacyAccepted,
  requirePrivacyConsent,
} from "./privacy-consent.ts";

const privacyPage = readFileSync(new URL("../app/privacy/page.tsx", import.meta.url), "utf8");
const privacyBody = readFileSync(new URL("../components/PrivacyPolicyBody.tsx", import.meta.url), "utf8");
const registerPage = readFileSync(new URL("../app/register/page.tsx", import.meta.url), "utf8");
const jobPage = readFileSync(new URL("../app/jobs/new/page.tsx", import.meta.url), "utf8");
const recommendations = readFileSync(new URL("../components/RecommendationsBoard.tsx", import.meta.url), "utf8");
const tradieProfile = readFileSync(new URL("../app/tradie/profile/page.tsx", import.meta.url), "utf8");
const registerApi = readFileSync(new URL("../app/api/auth/register/route.ts", import.meta.url), "utf8");
const jobsApi = readFileSync(new URL("../app/api/jobs/route.ts", import.meta.url), "utf8");
const recommendationsApi = readFileSync(new URL("../app/api/recommendations/route.ts", import.meta.url), "utf8");
const profileApi = readFileSync(new URL("../app/api/tradie/profile/route.ts", import.meta.url), "utf8");
const notice = readFileSync(new URL("../components/PrivacyNotice.tsx", import.meta.url), "utf8");
const consentField = readFileSync(new URL("../components/PrivacyConsentField.tsx", import.meta.url), "utf8");
const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const termsPage = readFileSync(new URL("../app/terms/page.tsx", import.meta.url), "utf8");
const footer = readFileSync(new URL("../components/SiteFooter.tsx", import.meta.url), "utf8");
const llms = readFileSync(new URL("../../public/llms.txt", import.meta.url), "utf8");

const PRIVACY_KEYS = [
  "privacyEffective",
  "privacyLead",
  "privacyOperatorBody",
  "privacyStripeBody",
  "privacyNoSellBody",
  "privacyQuestionsBody",
  "privacyVoiceTitle",
  "privacyVoiceBody",
  "privacyAlertsTitle",
  "privacyAlertsBody",
  "privacyCookiesTitle",
  "privacyCookiesBody",
  "privacyOverseasTitle",
  "privacyOverseasBody",
  "privacyRetentionTitle",
  "privacyRetentionBody",
  "privacyRightsTitle",
  "privacyRightsBody",
  "privacyComplaintsTitle",
  "privacyComplaintsBody",
  "consentAgreeBefore",
  "consentAgreeJoin",
  "consentAgreeAfter",
  "privacyConsentRequired",
  "privacyNoticeText",
  "privacyNoticeAccept",
  "termsTitle",
  "termsOfUse",
  "termsLead",
  "seeTermsPrivacy",
] as const;

describe("Privacy policy, consent, and notice", () => {
  it("publishes the 25 December 2026 privacy policy with the new sections and one contact block", () => {
    assert.equal(PRIVACY_EFFECTIVE_DATE, "25 December 2026");
    assert.match(privacyBody, /PRIVACY_EFFECTIVE_DATE/);
    assert.match(privacyBody, /privacyVoiceTitle/);
    assert.match(privacyBody, /privacyAlertsTitle/);
    assert.match(privacyBody, /privacyCookiesTitle/);
    assert.match(privacyBody, /privacyOverseasTitle/);
    assert.match(privacyBody, /privacyRetentionTitle/);
    assert.match(privacyBody, /privacyRightsTitle/);
    assert.match(privacyBody, /privacyComplaintsTitle/);
    assert.match(privacyBody, /EntityBoundary/);
    assert.doesNotMatch(privacyBody, /OfficialContacts/);
    assert.doesNotMatch(privacyPage, /OfficialContacts/);
    assert.equal((privacyBody.match(/OfficialContacts/g) ?? []).length, 0);
    assert.match(en.privacyVoiceBody, /does not record or store voice audio/);
    assert.match(en.privacyNoSellBody, /does not sell personal information/);
    assert.match(en.privacyOperatorBody, /Readiness Snapshot/);
    assert.match(en.privacyQuestionsBody, /Do not send identity documents/);
    assert.match(en.privacyStripeBody, /settled directly between the parties/);
    assert.equal(en.termsOfUse, "Platform Services Agreement");
    assert.equal(en.termsTitle, "Platform Services Agreement");
    assert.match(en.privacyConsentRequired, /Platform Services Agreement/);
  });

  it("renames Terms of Use to Platform Services Agreement and keeps one contact block on /terms", () => {
    assert.equal(LEGAL_EFFECTIVE_DATE, "25 December 2026");
    assert.match(termsPage, /title: "Platform Services Agreement"/);
    assert.match(termsPage, /path: "\/terms"/);
    assert.match(termsPage, /termsLead/);
    assert.match(termsPage, /LEGAL_EFFECTIVE_DATE/);
    assert.match(termsPage, /EntityBoundary/);
    assert.doesNotMatch(termsPage, /OfficialContacts/);
    assert.doesNotMatch(termsPage, /Terms of Use/);
    assert.match(footer, /termsOfUse/);
    assert.match(llms, /Platform Services Agreement: https:\/\/ubertradies.site\/terms/);
    assert.doesNotMatch(llms, /Terms of Use/);
  });

  it("translates privacy, consent, and cookie notice copy in every language", () => {
    assert.equal(LOCALES.length, 24);
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of PRIVACY_KEYS) {
        const value = dictionary[key];
        assert.equal(typeof value, "string");
        assert.ok(value.length > 0, `${locale.code} missing ${key}`);
        if (locale.code !== "en" && key !== "consentAgreeAfter") {
          assert.notEqual(value, en[key], `${locale.code} still English for ${key}`);
        }
      }
    }
  });

  it("requires privacy consent on registration, jobs, recommendations, and job alerts", () => {
    assert.equal(isPrivacyAccepted(true), true);
    assert.equal(isPrivacyAccepted("true"), true);
    assert.equal(isPrivacyAccepted("on"), true);
    assert.equal(isPrivacyAccepted(false), false);
    assert.equal(requirePrivacyConsent({}).ok, false);
    const accepted = requirePrivacyConsent({ privacyAccepted: true });
    assert.equal(accepted.ok, true);
    if (accepted.ok) assert.match(accepted.privacyAcceptedAt, /^\d{4}-\d{2}-\d{2}T/);
    assert.equal(requirePrivacyConsent(null).ok, false);
    if (!requirePrivacyConsent({}).ok) {
      assert.equal(requirePrivacyConsent({}).error, PRIVACY_CONSENT_ERROR);
      assert.equal(requirePrivacyConsent({}).code, PRIVACY_CONSENT_CODE);
    }

    for (const source of [registerApi, jobsApi, recommendationsApi, profileApi]) {
      assert.match(source, /requirePrivacyConsent/);
      assert.match(source, /privacy_consent_required|consent\.code/);
    }
    for (const source of [registerPage, jobPage, recommendations, tradieProfile, consentField]) {
      assert.match(source, /PrivacyConsentField|privacyAccepted/);
    }
    assert.match(consentField, /target="_blank"/);
    assert.match(consentField, /rel="noopener noreferrer"/);
    assert.match(consentField, /href="\/privacy"/);
    assert.match(consentField, /href="\/terms"/);
    assert.match(registerApi, /privacy_accepted_at/);
    assert.match(jobsApi, /privacy_accepted_at/);
    assert.match(recommendationsApi, /privacy_accepted_at/);
    assert.match(profileApi, /privacy_accepted_at/);
  });

  it("ships an accessible cookie notice that stays clear of the Voice Guide", () => {
    assert.match(layout, /PrivacyNotice/);
    assert.match(layout, /GoogleTagManager/);
    assert.match(en.privacyCookiesBody, /Google Tag Manager/);
    assert.match(en.privacyNoticeText, /Google Tag Manager/);
    assert.match(notice, /ut_privacy_notice/);
    assert.match(notice, /localStorage/);
    assert.match(notice, /privacyNoticeAccept/);
    assert.match(notice, /href="\/privacy"/);
    assert.match(notice, /href="\/terms"/);
    assert.match(css, /\.privacy-notice/);
    assert.match(css, /has-privacy-notice/);
    assert.match(css, /--privacy-notice-height/);
    assert.match(css, /min-height: 2\.75rem/);
    assert.match(css, /inset-inline/);
    assert.match(css, /unicode-bidi: isolate/);
    assert.match(css, /\.contact-bar a\.contact-extra/);
    assert.match(notice, /ResizeObserver/);
    assert.match(notice, /--privacy-notice-height/);
  });
});
