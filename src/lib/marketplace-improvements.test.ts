import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { isReportReason, reportReasonLabel } from "./account-reports.ts";
import { analyticsPayload, isAnalyticsEventName } from "./analytics.ts";
import { improvementsEn } from "./i18n/improvements-en.ts";
import { COUNTRY_GUIDES } from "./country-guides.ts";
import { hreflangLanguages, isHreflangPath, languageUrl } from "./language-urls.ts";
import { LOCAL_LANDINGS, localLandingPath } from "./local-landings.ts";
import {
  invitePath,
  isReferralCode,
  normalizeReferralCode,
  TRADIE_REFERRAL_AWARD_CAP,
  TRADIE_REFERRAL_BONUS_CREDITS,
  TRADIE_REFERRAL_CREDIT_CAP,
  REFERRAL_ACTIVE_TRIGGER,
} from "./invite-referrals.ts";
import { redactMessageBody } from "./job-messages.ts";
import { canonicalPathForLocale, pageMetadata } from "./seo.ts";
import { tradieBadgeHtml, tradieBadgeSvg } from "./tradie-badge.ts";

const registerSource = readFileSync(new URL("../app/register/page.tsx", import.meta.url), "utf8");
const jobSource = readFileSync(new URL("../app/jobs/new/page.tsx", import.meta.url), "utf8");
const photosSource = readFileSync(new URL("../app/api/tradie/photos/route.ts", import.meta.url), "utf8");
const messagesSource = readFileSync(new URL("../app/api/jobs/[id]/messages/route.ts", import.meta.url), "utf8");
const llms = readFileSync(new URL("../../public/llms.txt", import.meta.url), "utf8");
const audience = readFileSync(new URL("./i18n/audience-en.ts", import.meta.url), "utf8");

describe("marketplace improvements", () => {
  it("keeps registration essentials and invite handling", () => {
    assert.match(registerSource, /registerMoreOptions/);
    assert.match(registerSource, /LeadDeliveryFields/);
    assert.match(registerSource, /PrivacyConsentField/);
    assert.match(registerSource, /referralCode/);
    assert.match(registerSource, /LocationFields compact/);
  });

  it("keeps job posting essentials and optional photos", () => {
    assert.match(jobSource, /jobMoreOptions/);
    assert.match(jobSource, /JobPhotoAttach/);
    assert.match(jobSource, /PrivacyConsentField/);
  });

  it("processes uploaded photos and redacts job messages", () => {
    assert.match(photosSource, /processUploadedPhoto/);
    assert.match(readFileSync(new URL("./job-photos.ts", import.meta.url), "utf8"), /hasLeadUnlock/);
    assert.match(readFileSync(new URL("./invite-referrals.ts", import.meta.url), "utf8"), /cp.status = 'paid'/);
    assert.match(readFileSync(new URL("../components/JobPhotoAttach.tsx", import.meta.url), "utf8"), /response.ok/);
    assert.match(readFileSync(new URL("../components/JobPhotoGalleryPrivate.tsx", import.meta.url), "utf8"), /refreshKey/);
    assert.match(readFileSync(new URL("../components/LocationFields.tsx", import.meta.url), "utf8"), /name="workMode"/);
    assert.doesNotMatch(
      readFileSync(new URL("../components/LocationFields.tsx", import.meta.url), "utf8"),
      /compact \?[\s\S]*name="workMode" value=\{defaultWorkMode\}/,
    );
    assert.match(messagesSource, /redactMessageBody/);
    assert.equal(redactMessageBody("Call me on 0412 345 678", false).includes("0412"), false);
    assert.equal(redactMessageBody("Call me on 0412 345 678", true).includes("0412"), true);
  });

  it("caps tradie referral awards and blocks invalid codes", () => {
    assert.equal(TRADIE_REFERRAL_BONUS_CREDITS, 10);
    assert.equal(TRADIE_REFERRAL_AWARD_CAP, 10);
    assert.equal(TRADIE_REFERRAL_CREDIT_CAP, 100);
    assert.equal(normalizeReferralCode(" ab-12 "), "AB12");
    assert.equal(isReferralCode("ABCD1234"), true);
    assert.equal(isReferralCode("bad"), false);
    assert.match(invitePath("ABCD1234", "tradie"), /role=provider/);
    assert.match(invitePath("ABCD1234", "partner"), /partner=1/);
    assert.match(REFERRAL_ACTIVE_TRIGGER, /valid ABN/);
    assert.match(REFERRAL_ACTIVE_TRIGGER, /confirmed paid credit purchase/);
    assert.equal(improvementsEn.referralActiveTrigger, REFERRAL_ACTIVE_TRIGGER);
  });

  it("publishes crawlable language URLs and hreflang for key pages", () => {
    assert.equal(isHreflangPath("/faq"), true);
    assert.equal(languageUrl("/faq", "es"), "https://ubertradies.site/faq?lang=es");
    assert.equal(canonicalPathForLocale("/faq", "fr"), "/faq?lang=fr");
    const languages = hreflangLanguages("/");
    assert.equal(languages["x-default"], "https://ubertradies.site");
    assert.equal(languages.es, "https://ubertradies.site/?lang=es");
    const meta = pageMetadata({ title: "FAQ", description: "Answers", path: "/faq", locale: "de" });
    assert.equal(meta.alternates?.canonical, "/faq?lang=de");
  });

  it("adds useful local and country pages without invented listings", () => {
    assert.equal(LOCAL_LANDINGS.length, 22);
    assert.equal(localLandingPath("builder", "brisbane"), "/trades/builder/brisbane");
    assert.equal(localLandingPath("landscaper", "melbourne"), "/trades/landscaper/melbourne");
    assert.equal(localLandingPath("plumber", "sydney"), "/trades/plumber/sydney");
    assert.equal(COUNTRY_GUIDES.length, 6);
    assert.match(COUNTRY_GUIDES[0].licensing, /does not verify/);
  });

  it("keeps international coverage consistent and avoids free quotes", () => {
    assert.match(llms, /open worldwide|Anyone in any country|Country guides cover Australia, New Zealand/);
    assert.doesNotMatch(llms, /proposed expansion markets/);
    assert.doesNotMatch(audience, /proposed expansion markets/);
    assert.doesNotMatch(audience, /free quotes/i);
  });

  it("builds an optional tradie badge and privacy-safe analytics payloads", () => {
    assert.match(tradieBadgeHtml("abc", "Harbour Plumbing"), /tradies\/abc/);
    assert.match(tradieBadgeSvg("Harbour Plumbing"), /Ubertradies/);
    assert.equal(isAnalyticsEventName("job_posted"), true);
    assert.deepEqual(analyticsPayload("job_posted"), { event: "job_posted" });
    assert.equal(isReportReason("spam"), true);
    assert.equal(reportReasonLabel("scam"), "Suspected scam");
  });
});
