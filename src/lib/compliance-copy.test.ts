import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { YEARLY_LEAD_PACKS, ADVERTISING_PLAN } from "./credits.ts";
import { OPERATOR } from "./entity.ts";
import { LOCALES } from "./i18n/locales.ts";
import { en, getDictionary } from "./i18n/dictionaries.ts";
import { moreEn } from "./i18n/more-en.ts";
import { SPEECH_LOCALES, allSpeechLocalesMapped } from "./voice/speech-locales.ts";

const payments = readFileSync(new URL("../app/payments/page.tsx", import.meta.url), "utf8");
const advertise = readFileSync(new URL("../app/advertise/page.tsx", import.meta.url), "utf8");
const how = readFileSync(new URL("../app/how-it-works/page.tsx", import.meta.url), "utf8");
const register = readFileSync(new URL("../app/register/page.tsx", import.meta.url), "utf8");
const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const tradieHomePricing = readFileSync(new URL("../components/TradieHomePricing.tsx", import.meta.url), "utf8");
const creditsPage = readFileSync(new URL("../app/credits/page.tsx", import.meta.url), "utf8");
const safety = readFileSync(new URL("../app/safety/page.tsx", import.meta.url), "utf8");
const llms = readFileSync(new URL("../../public/llms.txt", import.meta.url), "utf8");
const sitemapTest = readFileSync(new URL("./sitemap-xml.test.ts", import.meta.url), "utf8");
const contactBar = readFileSync(new URL("../components/ContactBar.tsx", import.meta.url), "utf8");
const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const footer = readFileSync(new URL("../components/SiteFooter.tsx", import.meta.url), "utf8");
const terms = readFileSync(new URL("../app/terms/page.tsx", import.meta.url), "utf8");
const privacy = readFileSync(new URL("../components/PrivacyPolicyBody.tsx", import.meta.url), "utf8");
const readiness = readFileSync(new URL("../app/readiness/page.tsx", import.meta.url), "utf8");
const tradies = readFileSync(new URL("../app/tradies/page.tsx", import.meta.url), "utf8");
const verifyScope = readFileSync(new URL("../components/VerifyScopeNotice.tsx", import.meta.url), "utf8");
const stripeSource = readFileSync(new URL("./stripe.ts", import.meta.url), "utf8");
const creditsHub = readFileSync(new URL("../components/CreditsHub.tsx", import.meta.url), "utf8");
const pricingChoice = readFileSync(new URL("../components/PricingChoice.tsx", import.meta.url), "utf8");
const pricingPage = readFileSync(new URL("../app/pricing/page.tsx", import.meta.url), "utf8");
const registerBusiness = readFileSync(new URL("../app/register-your-business/page.tsx", import.meta.url), "utf8");
const audienceLanding = readFileSync(new URL("../components/AudienceLandingView.tsx", import.meta.url), "utf8");
const leadCostNote = readFileSync(new URL("../components/LeadCostComparisonNote.tsx", import.meta.url), "utf8");
const leadCostCopy = readFileSync(new URL("./lead-cost-comparison.ts", import.meta.url), "utf8");

describe("Compliance, pricing, and language coverage", () => {
  it("publishes the final yearly packs, annual unlimited pack, and 30-minute priority sequence", () => {
    assert.deepEqual(
      YEARLY_LEAD_PACKS.map((pack) => [pack.id, pack.amountExGst, pack.credits, pack.unlimitedPostcodes]),
      [
        ["yearly-lite", 30, 55, true],
        ["yearly-starter", 80, 155, true],
        ["yearly-advanced", 200, 310, true],
        ["yearly-premium", 400, 595, true],
        ["yearly-platinum", 600, 850, true],
      ],
    );
    assert.equal(ADVERTISING_PLAN.amountExGst, 1200);
    assert.equal(ADVERTISING_PLAN.durationMonths, 12);
    assert.match(moreEn.priorityWindowStep1, /First 30 minutes/);
    assert.match(moreEn.priorityWindowStep2, /After 30 minutes/);
    assert.match(moreEn.priorityWindowStep3, /After 7 days/);
    assert.match(moreEn.yearlyPackUnlimitedPostcodes, /any postcode/);
    assert.match(moreEn.yearlyPackPrice, /\/ year/);
    assert.match(moreEn.yearlyPacksLead, /12 months/);
    assert.doesNotMatch(moreEn.yearlyPacksTitle, /month/i);
    assert.doesNotMatch(moreEn.pricingChoiceLead, /monthly/i);
    assert.doesNotMatch(moreEn.quotePriorityNote, /monthly/i);
    assert.doesNotMatch(moreEn.priorityWindowStep1, /monthly/i);
    assert.match(moreEn.pricingUnlimitedBody, /unlimited service radiuses/);
    for (const source of [payments, advertise, how, tradieHomePricing]) {
      assert.match(source, /PricingChoice|Annual Unlimited Lead Pack|30 minutes|yearly lead credit pack/i);
      assert.doesNotMatch(source, /monthly lead credit pack/i);
    }
    assert.doesNotMatch(llms, /A\$\s*\d/);
    assert.doesNotMatch(llms, /yearly lead credit pack/i);
    assert.doesNotMatch(llms, /\/ month/);
    assert.doesNotMatch(payments, /monthly lead credit pack/i);
    assert.doesNotMatch(advertise, /Monthly packs/);
    assert.match(stripeSource, /billing_interval/);
    assert.match(stripeSource, /"year"/);
    assert.match(stripeSource, /12 months/);
    assert.doesNotMatch(stripeSource, /\/ month/);
    assert.doesNotMatch(stripeSource, /monthly lead/i);
    assert.match(creditsHub, /yearlyPackPrice/);
    assert.match(pricingChoice, /yearlyPacksTitle/);
    assert.doesNotMatch(creditsHub, /monthlyPack/);
    assert.doesNotMatch(pricingChoice, /monthlyPack/);
    assert.match(creditsPage, /PaymentsPage/);
    assert.doesNotMatch(llms, /1 postcode/);
    assert.doesNotMatch(llms, /hipages/i);
    assert.doesNotMatch(llms, /A\$30 \+ GST/);
    assert.doesNotMatch(llms, /55 lead credits/);
    assert.doesNotMatch(llms, /A\$80 \+ GST/);
    assert.match(moreEn.leadPackBuyerDiscountNote, /10% less/);
    assert.match(moreEn.priorityWindowStep1, /Lite/);
    assert.doesNotMatch(llms, /A\$200 \+ GST/);
    assert.doesNotMatch(llms, /A\$400 \+ GST/);
    assert.doesNotMatch(llms, /A\$600 \+ GST/);
  });

  it("publishes the Pay-Per-Lead Category Guide on the requested pages", () => {
    assert.equal(moreEn.payPerLeadRateCleaning, "A$4 – A$18");
    assert.equal(moreEn.payPerLeadRateHandyman, "A$6 – A$25");
    assert.equal(moreEn.payPerLeadRateTrades, "A$12 – A$38");
    assert.equal(moreEn.payPerLeadRateSpecialist, "A$28 – A$65");
    assert.equal(moreEn.payPerLeadRateOutdoor, "A$28 – A$78");
    assert.equal(moreEn.payPerLeadRateMajor, "A$42 – A$95");
    assert.equal(moreEn.payPerLeadRateProfessional, "A$15 – A$45 (standard) / A$45 – A$85 (major)");
    assert.match(moreEn.payPerLeadGuideLead, /ex GST/);
    assert.match(moreEn.payPerLeadGuideLead, /Stripe-supported currency/);
    assert.match(moreEn.payPerLeadGuideNote, /first 30-minute priority window/);
    assert.match(moreEn.payPerLeadGuideNote, /unlimited postcodes/);
    assert.match(moreEn.payPerLeadGuideNote, /1 credit per day until free/);
    assert.match(moreEn.leadPackBuyerDiscountNote, /10% less/);
    assert.match(moreEn.leadPackBuyerDiscountNote, /30-minute priority window/);
    const pricingChoice = readFileSync(new URL("../components/PricingChoice.tsx", import.meta.url), "utf8");
    const guide = readFileSync(new URL("../components/PayPerLeadCategoryGuide.tsx", import.meta.url), "utf8");
    assert.match(pricingChoice, /PayPerLeadCategoryGuide/);
    assert.match(guide, /payPerLeadGuideTitle/);
    assert.match(guide, /leadPackBuyerDiscountNote/);
    assert.match(guide, /payPerLeadGuidePackRate/);
    assert.equal((guide.match(/leadPackBuyerDiscountNote/g) || []).length, 1);
    for (const source of [payments, advertise, how, creditsPage]) {
      assert.match(source, /PricingChoice|PaymentsPage/);
    }
    assert.doesNotMatch(llms, /Pay-Per-Lead Category Guide/);
    assert.doesNotMatch(llms, /A\$4 – A\$18/);
    assert.doesNotMatch(llms, /A\$42 – A\$95/);
    assert.doesNotMatch(llms, /A\$15 – A\$45 \(standard\) \/ A\$45 – A\$85 \(major\)/);
    assert.doesNotMatch(llms, /hipages/i);
    assert.doesNotMatch(guide, /hipages/i);
    assert.doesNotMatch(moreEn.payPerLeadGuideNote, /hipages/i);
  });

  it("tells tradies pay-per-lead is cheaper than the big lead sites without naming competitors", () => {
    assert.match(pricingPage, /LeadCostComparisonNote/);
    assert.match(register, /LeadCostComparisonNote/);
    assert.match(register, /role !== "customer"/);
    assert.match(audienceLanding, /register-your-business/);
    assert.match(audienceLanding, /LeadCostComparisonNote/);
    assert.match(leadCostNote, /PAY_PER_LEAD_VS_BIG_LEAD_SITES/);
    assert.match(leadCostCopy, /big lead sites/);
    assert.match(leadCostCopy, /TRADITIONAL_SHARED_LEAD_PLATFORMS/);
    for (const source of [pricingPage, register, registerBusiness, audienceLanding, leadCostNote, leadCostCopy, llms]) {
      assert.doesNotMatch(source, /hipages/i);
    }
  });

  it("keeps verified live zero counters off the public homepage and clarifies operator document checks", () => {
    assert.doesNotMatch(home, /counts\.live/);
    assert.doesNotMatch(home, /liveActivityTitle/);
    assert.doesNotMatch(home, /verifiedLiveNote/);
    assert.doesNotMatch(home, /foundingCountsNote/);
    assert.doesNotMatch(home, /marketplaceCounts/);
    assert.match(home, /canViewTradiePricing/);
    assert.match(home, /TradieHomePricing/);
    assert.doesNotMatch(home, /<PricingChoice/);
    assert.doesNotMatch(home, /counts\.sample/);
    assert.match(home, /HomeLiveActivity/);
    assert.match(home, /HomeEmptyListings/);
    assert.match(moreEn.foundingTradiesTitle, /Founding Tradies Now Open/);
    assert.match(moreEn.foundingJobsTitle, /No open jobs in this area yet/);
    assert.match(moreEn.operatorDocumentCheckNote, /not automatic government verification/);
    assert.match(safety, /ComplianceCheckNotice/);
    assert.match(moreEn.confirmLicencesNote, /relevant authority/);
  });

  it("keeps the official Administration phone route and sitemap XML escaping tests", () => {
    assert.equal(OPERATOR.phone, "+61 420 112 731");
    assert.equal(OPERATOR.phoneTel, "+61420112731");
    assert.match(contactBar, /tel:\$\{OPERATOR\.phoneTel\}/);
    assert.match(contactBar, /administrationLabel/);
    assert.match(contactBar, /bdi dir="ltr"/);
    assert.match(sitemapTest, /serializeSitemapXml/);
  });

  it("covers every new pricing, sample, compliance, and voice key in all 24 languages", () => {
    const keys = [
      "pricingChoiceLead",
      "yearlyPacksLead",
      "yearlyPackUnlimitedPostcodes",
      "yearlyPackPrice",
      "priorityWindowStep1",
      "priorityWindowStep2",
      "priorityWindowStep3",
      "foundingTradiesTitle",
      "foundingTradiesLead",
      "foundingJobsTitle",
      "foundingJobsLead",
      "operatorDocumentCheckNote",
      "voiceGuideVoiceFallback",
      "uponHomeBody",
      "payPerLeadGuideTitle",
      "payPerLeadGuideLead",
      "payPerLeadCatCleaning",
      "payPerLeadCatHandyman",
      "payPerLeadCatTrades",
      "payPerLeadCatSpecialist",
      "payPerLeadCatOutdoor",
      "payPerLeadCatMajor",
      "payPerLeadCatProfessional",
      "payPerLeadGuideNote",
      "leadPackBuyerDiscountNote",
      "payPerLeadGuidePackRate",
      "verifySectionTitle",
      "verifySectionLead",
      "verifyCanTitle",
      "verifyCanBusinessTitle",
      "verifyCanBusinessBody",
      "verifyCanRegistersTitle",
      "verifyCanRegistersBody",
      "verifyCanDocumentsTitle",
      "verifyCanDocumentsBody",
      "verifyCannotTitle",
      "verifyCannotInsuranceTitle",
      "verifyCannotInsuranceBody",
      "verifyCannotIdentityTitle",
      "verifyCannotIdentityBody",
      "verifyCannotSuitabilityTitle",
      "verifyCannotSuitabilityBody",
      "verifySummary",
      "verifyReadFull",
    ] as const;
    assert.equal(LOCALES.length, 24);
    assert.equal(allSpeechLocalesMapped(), true);
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        assert.equal(typeof dictionary[key], "string");
        assert.ok(dictionary[key].length > 0, `${locale.code} missing ${key}`);
        if (locale.code !== "en") {
          assert.notEqual(dictionary[key], en[key], `${locale.code} still English for ${key}`);
        }
      }
      assert.match(SPEECH_LOCALES[locale.code], /^[a-z]{2,3}-[A-Z]{2}$/);
      assert.equal("monthlyPacksTitle" in dictionary, false);
      assert.doesNotMatch(dictionary.yearlyPacksTitle, /monthly/i);
      assert.doesNotMatch(dictionary.yearlyPacksLead, /monthly/i);
      assert.doesNotMatch(dictionary.yearlyPackPrice, /\/ month/i);
      assert.doesNotMatch(dictionary.pricingChoiceLead, /monthly lead credit pack/i);
      assert.doesNotMatch(dictionary.benchmarksFaq4A, /monthly credit packs/i);
    }
  });

  it("does not claim the site is currently under legal review", () => {
    assert.equal("legalReviewStatus" in moreEn, false);
    assert.equal("legalReviewNotice" in moreEn, false);
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      assert.equal("legalReviewStatus" in dictionary, false);
      assert.equal("legalReviewNotice" in dictionary, false);
      assert.doesNotMatch(JSON.stringify(dictionary), /currently under.{0,80}legal review/i);
      assert.doesNotMatch(JSON.stringify(dictionary), /under Australian and international legal review/i);
    }
    assert.doesNotMatch(layout, /LegalReviewNotice/);
    assert.match(layout, /<ContactBar \/>[\s\S]*<SiteHeader \/>/);
    assert.doesNotMatch(footer, /legalReviewStatus|legal-review-footer/);
    assert.doesNotMatch(terms, /LegalReviewPageNotice/);
    assert.doesNotMatch(privacy, /LegalReviewPageNotice/);
    assert.doesNotMatch(readiness, /LegalReviewPageNotice/);
    assert.doesNotMatch(llms, /currently under.{0,80}legal review/i);
  });

  it("publishes what Ubertradies can and cannot verify on safety and related pages", () => {
    assert.match(moreEn.verifySectionTitle, /What Ubertradies Can & Cannot Verify/);
    assert.match(moreEn.verifyCanBusinessBody, /Australian Business Register \(ABR\)/);
    assert.match(moreEn.verifyCanRegistersBody, /Verify\.licence NSW/);
    assert.match(moreEn.verifyCanRegistersBody, /AHPRA/);
    assert.match(moreEn.verifyCanRegistersBody, /NDIS Commission/);
    assert.match(moreEn.verifyCanDocumentsBody, /Certificates of Currency/);
    assert.match(moreEn.verifyCannotInsuranceBody, /Certificate of Currency only shows cover on the date issued/);
    assert.match(moreEn.verifyCannotIdentityBody, /Working With Children Checks|WWCC/);
    assert.match(moreEn.verifyCannotSuitabilityBody, /independently confirming current licences/);
    assert.match(safety, /VerifyScopeSection/);
    assert.match(verifyScope, /what-we-can-verify/);
    assert.match(terms, /VerifyScopeSummary/);
    assert.match(register, /VerifyScopeSummary/);
    assert.match(tradies, /VerifyScopeSummary/);
  });
});
