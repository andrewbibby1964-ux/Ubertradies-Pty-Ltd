import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LOCALES } from "./locales.ts";
import { en, getDictionary } from "./dictionaries.ts";
import { extraEn } from "./extra-en.ts";

describe("Full-site dictionaries", () => {
  it("covers every supported language with every English key", () => {
    const keys = Object.keys(en);
    assert.ok(keys.length > 300);
    assert.equal(Object.keys(extraEn).length > 200, true);
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        const value = dictionary[key as keyof typeof dictionary];
        assert.equal(typeof value, "string");
        assert.ok(value.length > 0, `${locale.code} missing ${key}`);
        assert.notEqual(value, key);
      }
    }
  });

  it("translates homepage, currency, partners, and recommendations copy", () => {
    for (const locale of LOCALES) {
      if (locale.code === "en") continue;
      const dictionary = getDictionary(locale.code);
      assert.notEqual(dictionary.heroTitle, en.heroTitle);
      assert.notEqual(dictionary.homeCardsTitle, en.homeCardsTitle);
      assert.notEqual(dictionary.partnersMenu, en.partnersMenu);
      assert.notEqual(dictionary.currencyHelp, en.currencyHelp);
      assert.notEqual(dictionary.recommendationsEmpty, en.recommendationsEmpty);
      assert.notEqual(dictionary.findProviderLead, en.findProviderLead);
      assert.notEqual(dictionary.guideBadge, en.guideBadge);
      assert.notEqual(dictionary.guideLead, en.guideLead);
      assert.notEqual(dictionary.easyHeroTitle, en.easyHeroTitle);
      assert.notEqual(dictionary.easyHeroLead, en.easyHeroLead);
      assert.notEqual(dictionary.privacyLead, en.privacyLead);
      assert.notEqual(dictionary.privacyNoticeAccept, en.privacyNoticeAccept);
      assert.notEqual(dictionary.privacyConsentRequired, en.privacyConsentRequired);
      assert.notEqual(dictionary.termsOfUse, en.termsOfUse);
      assert.notEqual(dictionary.termsTitle, en.termsTitle);
      assert.notEqual(dictionary.uponHomeTitle, en.uponHomeTitle);
      assert.notEqual(dictionary.uponIndependenceBody, en.uponIndependenceBody);
      assert.notEqual(dictionary.formEmail, en.formEmail);
      assert.notEqual(dictionary.footerAdvertise, en.footerAdvertise);
      assert.notEqual(dictionary.loginLead, en.loginLead);
      assert.notEqual(dictionary.pricingChoiceLead, en.pricingChoiceLead);
      assert.notEqual(dictionary.priorityWindowStep1, en.priorityWindowStep1);
      assert.notEqual(dictionary.payPerLeadGuideTitle, en.payPerLeadGuideTitle);
      assert.notEqual(dictionary.payPerLeadCatCleaning, en.payPerLeadCatCleaning);
      assert.notEqual(dictionary.payPerLeadGuideNote, en.payPerLeadGuideNote);
      assert.equal(dictionary.payPerLeadRateCleaning, en.payPerLeadRateCleaning);
      assert.notEqual(dictionary.leadPackBuyerDiscountNote, en.leadPackBuyerDiscountNote);
      assert.notEqual(dictionary.payPerLeadGuidePackRate, en.payPerLeadGuidePackRate);
      assert.notEqual(dictionary.verifySectionTitle, en.verifySectionTitle);
      assert.notEqual(dictionary.verifySummary, en.verifySummary);
      assert.notEqual(dictionary.verifyReadFull, en.verifyReadFull);
      assert.notEqual(dictionary.leadDeliveryHelp, en.leadDeliveryHelp);
      assert.notEqual(dictionary.customerDeliveryHelp, en.customerDeliveryHelp);
      assert.notEqual(dictionary.leadDeliveryPhoneInvalid, en.leadDeliveryPhoneInvalid);
      assert.notEqual(dictionary.navFaq, en.navFaq);
      assert.notEqual(dictionary.faqPageTitle, en.faqPageTitle);
      assert.notEqual(dictionary.faqPageLead, en.faqPageLead);
      assert.notEqual(dictionary.navTradieSignIn, en.navTradieSignIn);
      assert.notEqual(dictionary.tradiePricingGateLead, en.tradiePricingGateLead);
      assert.notEqual(dictionary.bannerBodyPublic, en.bannerBodyPublic);
      assert.notEqual(dictionary.installAppTitle, en.installAppTitle);
      assert.notEqual(dictionary.installAppIosHint, en.installAppIosHint);
      assert.notEqual(dictionary.installAppAndroidHint, en.installAppAndroidHint);
      assert.notEqual(dictionary.installAppDismiss, en.installAppDismiss);
      assert.notEqual(dictionary.offlineTitle, en.offlineTitle);
      assert.notEqual(dictionary.offlineLead, en.offlineLead);
      assert.notEqual(dictionary.offlineRetry, en.offlineRetry);
      assert.notEqual(dictionary.offlineHome, en.offlineHome);
      assert.notEqual(dictionary.homePositioningLine, en.homePositioningLine);
      assert.notEqual(dictionary.homeValueRegister, en.homeValueRegister);
      assert.notEqual(dictionary.findTradieTitle, en.findTradieTitle);
      assert.notEqual(dictionary.internationalTitle, en.internationalTitle);
      assert.notEqual(dictionary.navPricing, en.navPricing);
      assert.notEqual(dictionary.homeCheckProviderTitle, en.homeCheckProviderTitle);
      assert.notEqual(dictionary.homePostJobsFree, en.homePostJobsFree);
      assert.notEqual(dictionary.homeEmptyListings, en.homeEmptyListings);
      assert.notEqual(dictionary.listenPage, en.listenPage);
      assert.notEqual(dictionary.postJobNeedsAccount, en.postJobNeedsAccount);
    }
  });

  it("keeps the two-sided homepage tagline in English", () => {
    assert.equal(
      en.easyHeroTitle,
      "Find a Tradie. Get the Job Done.",
    );
  });

  it("keeps translated homepage taglines to the same two sentences", () => {
    assert.equal(getDictionary("es").easyHeroTitle, "Encuentra un profesional. Termina el trabajo.");
    assert.equal(getDictionary("ar").easyHeroTitle, "اعثر على حرفي. أنجز العمل.");
    for (const locale of LOCALES) {
      if (locale.code === "en") continue;
      const title = getDictionary(locale.code).easyHeroTitle;
      assert.doesNotMatch(title, /Find more work|más trabajo|plus de travail|mehr Arbeit|more work/i, locale.code);
    }
  });

  it("translates leftover homepage and listing buttons in every language", () => {
    const buttonKeys = [
      "exploreCta",
      "prepareCta",
      "checkCta",
      "connectCta",
      "browseListings",
      "seeCategories",
      "requestQuote",
      "signUpService",
      "requestContact",
      "visitWebsite",
      "sendRequest",
      "postJob",
      "listSkillOrBusiness",
      "browseOpenJobs",
      "viewOpenJob",
      "signInToQuote",
    ] as const;
    for (const locale of LOCALES) {
      if (locale.code === "en") continue;
      const dictionary = getDictionary(locale.code);
      for (const key of buttonKeys) {
        assert.notEqual(dictionary[key], en[key], `${locale.code} still English for ${key}`);
      }
    }
  });
});
