import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { FAQ_ITEMS, faqItemsForViewer, faqSectionsForViewer } from "./faq.ts";
import { YEARLY_LEAD_PACKS, ADVERTISING_PLAN } from "./credits.ts";
import { LOCALES } from "./i18n/locales.ts";
import { en, getDictionary } from "./i18n/dictionaries.ts";
import {
  TRADIE_PRICING_FAQ_IDS,
  TRADIE_PRICING_PATHS,
  canViewTradiePricing,
  isTradiePricingFaqId,
  isTradiePricingPath,
} from "./tradie-access.ts";

const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const header = readFileSync(new URL("../components/SiteHeader.tsx", import.meta.url), "utf8");
const brandMark = readFileSync(new URL("../components/BrandMark.tsx", import.meta.url), "utf8");
const globalsCss = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const footer = readFileSync(new URL("../components/SiteFooter.tsx", import.meta.url), "utf8");
const payments = readFileSync(new URL("../app/payments/page.tsx", import.meta.url), "utf8");
const pricing = readFileSync(new URL("../app/pricing/page.tsx", import.meta.url), "utf8");
const credits = readFileSync(new URL("../app/credits/page.tsx", import.meta.url), "utf8");
const benchmarks = readFileSync(new URL("../app/benchmarks/page.tsx", import.meta.url), "utf8");
const advertise = readFileSync(new URL("../app/advertise/page.tsx", import.meta.url), "utf8");
const faqPage = readFileSync(new URL("../app/faq/page.tsx", import.meta.url), "utf8");
const faqBoard = readFileSync(new URL("../components/FaqBoard.tsx", import.meta.url), "utf8");
const gate = readFileSync(new URL("../components/TradiePricingGate.tsx", import.meta.url), "utf8");
const prompt = readFileSync(new URL("../components/TradiePricingPrompt.tsx", import.meta.url), "utf8");
const hero = readFileSync(new URL("../components/HomeHeroCopy.tsx", import.meta.url), "utf8");
const startingGate = readFileSync(new URL("../components/StartingGate.tsx", import.meta.url), "utf8");
const categoryCards = readFileSync(new URL("../components/HomeCategoryCards.tsx", import.meta.url), "utf8");
const tradieHomePricing = readFileSync(new URL("../components/TradieHomePricing.tsx", import.meta.url), "utf8");
const creditsHub = readFileSync(new URL("../components/CreditsHub.tsx", import.meta.url), "utf8");
const register = readFileSync(new URL("../app/register/page.tsx", import.meta.url), "utf8");
const footerSource = readFileSync(new URL("../components/SiteFooter.tsx", import.meta.url), "utf8");
const login = readFileSync(new URL("../app/login/page.tsx", import.meta.url), "utf8");

describe("Tradie pricing visibility", () => {
  it("lets only signed-in tradies and admins view tradie pricing", () => {
    assert.equal(canViewTradiePricing(null), false);
    assert.equal(canViewTradiePricing(undefined), false);
    assert.equal(canViewTradiePricing({ role: "customer" }), false);
    assert.equal(canViewTradiePricing({ role: "tradie" }), true);
    assert.equal(canViewTradiePricing({ role: "admin" }), true);
    for (const path of TRADIE_PRICING_PATHS) {
      assert.equal(isTradiePricingPath(path), true, path);
    }
    assert.equal(isTradiePricingPath("/"), false);
    assert.equal(isTradiePricingPath("/faq"), false);
  });

  it("hides tradie pricing and tradie-only homepage sections from public visitors and customers", () => {
    assert.match(home, /canViewTradiePricing/);
    assert.match(home, /tradieViewer \? <TradieHomePricing \/> : null/);
    assert.match(home, /showTradieEntry=\{tradieViewer\}/);
    assert.match(home, /showTradieCopy=\{tradieViewer\}/);
    assert.doesNotMatch(home, /<PricingChoice/);
    assert.doesNotMatch(home, /homepagePricingFaqTitle/);
    assert.doesNotMatch(home, /Your Jobs|yourJobs|OpenJobsBoard/);
    assert.doesNotMatch(home, /liveActivityTitle|verifiedLiveNote|foundingCountsNote/);
    assert.match(home, /HomeCategoryCards/);
    assert.match(home, /RecommendationsBoard/);
    assert.match(home, /CustomerInformationForm/);
    assert.match(home, /NDIS_SLUGS/);
    assert.match(home, /TRAINING_SLUGS/);
    assert.match(home, /WIDER_PROVIDER_SLUGS/);
    assert.match(hero, /easyHeroTitle/);
    assert.match(hero, /homeBrandName/);
    assert.match(hero, /HomeQuickSearch/);
    assert.match(categoryCards, /cardCustomersTitle/);
    assert.match(categoryCards, /cardProfessionalsTitle/);
    assert.match(categoryCards, /cardEducatorsTitle/);
    assert.match(startingGate, /showTradiePaths/);
    assert.match(startingGate, /NEED_WORKERS/);
    assert.equal(
      en.easyHeroTitle,
      "Find a Tradie. Get the Job Done.",
    );
    assert.match(header, /homePage = pathname === "\/"/);
    assert.match(header, /<BrandMark prominent=\{homePage\} \/>/);
    assert.match(header, /homePage \? "text-xl sm:text-2xl" : "text-lg"/);
    assert.match(header, /UBERTRADIES PTY LTD/);
    assert.match(brandMark, /function GoldCrown/);
    assert.match(brandMark, /<svg[\s\S]*className="brand-crown"/);
    assert.match(brandMark, /prominent \? "h-12 w-12/);
    assert.match(brandMark, /: "h-11 w-11"/);
    assert.match(globalsCss, /\.brand-crown/);
    assert.match(globalsCss, /overflow: visible/);
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      assert.equal(typeof dictionary.easyHeroTitle, "string");
      assert.ok(dictionary.easyHeroTitle.length > 0, locale.code);
      assert.equal(typeof dictionary.navTradieSignIn, "string");
      assert.ok(dictionary.tradiePricingGateLead.length > 0, locale.code);
    }
  });

  it("keeps a tradie sign-in entry and shows tradie pricing tools after tradie sign-in", () => {
    assert.match(header, /navTradieSignIn/);
    assert.match(header, /tradieViewer/);
    assert.match(header, /href: "\/benchmarks"/);
    assert.match(header, /href: "\/payments"/);
    assert.match(footer, /tradieViewer/);
    assert.match(footer, /href="\/advertise"/);
    assert.match(footer, /href="\/benchmarks"/);
    assert.match(footer, /href="\/payments"/);
    assert.match(tradieHomePricing, /PricingChoice/);
    assert.match(tradieHomePricing, /homepagePricingFaqTitle/);
    assert.match(creditsHub, /YEARLY_LEAD_PACKS/);
    assert.match(creditsHub, /PayPerLeadCategoryGuide|yearlyPacksTitle/);
    assert.deepEqual(
      YEARLY_LEAD_PACKS.map((pack) => pack.amountExGst),
      [30, 80, 200, 400, 600],
    );
    assert.equal(ADVERTISING_PLAN.amountExGst, 1200);
  });

  it("gates direct tradie pricing routes until a tradie is signed in", () => {
    assert.match(payments, /canViewTradiePricing/);
    assert.match(payments, /TradiePricingPrompt/);
    assert.match(payments, /PricingChoice/);
    assert.match(payments, /CreditsHub/);
    assert.match(pricing, /What is free/);
    assert.match(pricing, /YEARLY_LEAD_PACKS/);
    assert.doesNotMatch(pricing, /MONTHLY_PLANS/);
    assert.doesNotMatch(pricing, />Monthly plans</);
    assert.match(pricing, /ADVERTISING_PLAN/);
    assert.doesNotMatch(pricing, /PaymentsPage/);
    assert.match(credits, /PaymentsPage/);
    assert.match(benchmarks, /TradiePricingGate/);
    assert.match(advertise, /TradiePricingGate/);
    assert.match(gate, /canViewTradiePricing/);
    assert.match(gate, /TradiePricingPrompt/);
    assert.match(prompt, /tradiePricingGateLead/);
    assert.match(prompt, /\/login\?next=\/payments/);
    assert.match(prompt, /\/register\?role=provider/);
    assert.doesNotMatch(register, /PricingChoice/);
    assert.match(footerSource, /AUTH_CHANGED_EVENT/);
    assert.match(footerSource, /pathname/);
    assert.match(login, /notifyAuthChanged/);
    assert.equal(
      en.tradiePricingGateLead,
      "Sign in or register as a tradie to view tradie pricing and lead packs.",
    );
  });

  it("hides tradie pricing FAQ items unless a tradie is signed in", () => {
    assert.match(faqPage, /canViewTradiePricing/);
    assert.match(faqPage, /faqPageJsonLd\(showTradiePricing\)/);
    assert.match(faqBoard, /faqSectionsForViewer/);
    assert.match(faqBoard, /showTradiePricing/);
    assert.match(faqBoard, /faqSearchPlaceholderPublic/);
    assert.match(faqPage, /faqPageLeadPublic/);
    const publicItems = faqItemsForViewer(false);
    const tradieItems = faqItemsForViewer(true);
    assert.equal(tradieItems.length, FAQ_ITEMS.length);
    assert.equal(
      publicItems.some((item) => isTradiePricingFaqId(item.id)),
      false,
    );
    for (const id of TRADIE_PRICING_FAQ_IDS) {
      assert.equal(
        tradieItems.some((item) => item.id === id),
        true,
        id,
      );
    }
    assert.equal(faqSectionsForViewer(false).some((section) => section.id === "customers"), true);
    assert.equal(publicItems.some((item) => item.id === "post-job"), true);
    assert.equal(publicItems.some((item) => item.id === "contact"), true);
  });
});
