import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { LOCALES } from "./i18n/locales.ts";
import { en, getDictionary } from "./i18n/dictionaries.ts";
import { moreEn } from "./i18n/more-en.ts";
import { faqEn } from "./i18n/faq-en.ts";
import { PUBLIC_SITEMAP_PATHS } from "./seo.ts";
import {
  CLARITY_CARDS,
  READINESS_CHECKS,
  completeAllReadinessChecks,
  completedReadinessCount,
  emptyReadinessState,
  parseReadinessState,
  readinessProgressLabel,
  serializeReadinessState,
  toggleReadinessCheck,
} from "./readiness.ts";

const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const readinessPage = readFileSync(new URL("../app/readiness/page.tsx", import.meta.url), "utf8");
const snapshot = readFileSync(new URL("../components/ReadinessSnapshot.tsx", import.meta.url), "utf8");
const faqPage = readFileSync(new URL("../app/faq/page.tsx", import.meta.url), "utf8");
const faqBoard = readFileSync(new URL("../components/FaqBoard.tsx", import.meta.url), "utf8");
const faq = readFileSync(new URL("./faq.ts", import.meta.url), "utf8");
const demoHub = readFileSync(new URL("../components/DemoCustomerHub.tsx", import.meta.url), "utf8");
const login = readFileSync(new URL("../app/login/page.tsx", import.meta.url), "utf8");
const dashboard = readFileSync(new URL("../app/dashboard/page.tsx", import.meta.url), "utf8");
const demoTradies = readFileSync(new URL("../app/demo/tradies/page.tsx", import.meta.url), "utf8");
const header = readFileSync(new URL("../components/SiteHeader.tsx", import.meta.url), "utf8");
const footer = readFileSync(new URL("../components/SiteFooter.tsx", import.meta.url), "utf8");

describe("Readiness Checklist", () => {
  it("publishes a dedicated /readiness page with the 8-step checklist and clarity guidance", () => {
    assert.match(readinessPage, /path: "\/readiness"/);
    assert.match(readinessPage, /ReadinessSnapshot/);
    assert.match(snapshot, /id="checklist"/);
    assert.match(readinessPage, /id="clarity"/);
    assert.match(readinessPage, /claritySafety/);
    assert.match(readinessPage, /readinessMarketplaceNote/);
    assert.doesNotMatch(readinessPage, /LegalReviewPageNotice/);
    assert.match(readinessPage, /uponTrustNote/);
    assert.doesNotMatch(readinessPage, /information-only|no active matching|no payment collection|ubertradies\.online/i);
    assert.equal(PUBLIC_SITEMAP_PATHS.includes("/readiness"), true);
    assert.match(header, /href: "\/readiness"/);
    assert.match(footer, /href="\/readiness"/);
    assert.equal(READINESS_CHECKS.length, 8);
    assert.equal(CLARITY_CARDS.length, 4);
    assert.match(READINESS_CHECKS[0].prompt, /public job post or private review/);
    assert.match(READINESS_CHECKS[2].prompt, /verified capability/);
    assert.match(READINESS_CHECKS[3].prompt, /licence, insurance, or credential type/);
    assert.match(CLARITY_CARDS[1].body, /country, region, state, province and municipality/);
    assert.match(moreEn.readinessMarketplaceNote, /not a regulator, insurer, employer, or licensing authority/);
    assert.match(moreEn.claritySafety, /Clarity is a safety feature/);
  });

  it("tracks interactive 0/8 to 8/8 progress, persistence, and reset", () => {
    const empty = emptyReadinessState();
    assert.equal(completedReadinessCount(empty), 0);
    assert.equal(readinessProgressLabel(empty), "0/8");

    let state = empty;
    for (const check of READINESS_CHECKS) {
      state = toggleReadinessCheck(state, check.id, true);
    }
    assert.equal(completedReadinessCount(state), 8);
    assert.equal(readinessProgressLabel(state), "8/8");
    assert.equal(readinessProgressLabel(completeAllReadinessChecks()), "8/8");

    const stored = serializeReadinessState(state);
    assert.equal(readinessProgressLabel(parseReadinessState(stored)), "8/8");
    assert.equal(readinessProgressLabel(parseReadinessState("not-json")), "0/8");
    assert.equal(readinessProgressLabel(emptyReadinessState()), "0/8");

    assert.match(snapshot, /readinessProgressLabel/);
    assert.match(snapshot, /readinessReset/);
    assert.match(snapshot, /localStorage/);
    assert.match(snapshot, /sessionStorage/);
    assert.match(snapshot, /emptyReadinessState/);
    assert.match(snapshot, /role="progressbar"/);
    assert.match(snapshot, /data-readiness-progress/);
  });

  it("links the checklist from the customer front page, FAQ, and Try Demo", () => {
    assert.match(home, /href="\/readiness"/);
    assert.match(home, /readinessChecklist/);
    assert.match(home, /openReadiness/);
    assert.match(faq, /faqReadinessQ/);
    assert.match(faqBoard, /href="\/readiness"/);
    assert.match(faqPage, /FaqBoard/);
    assert.match(demoHub, /href="\/readiness"/);
    assert.match(login, /href="\/readiness"/);
    assert.match(dashboard, /href="\/readiness"/);
    assert.match(demoTradies, /href="\/readiness"/);
    assert.match(faqEn.faqReadinessA, /\/readiness/);
    assert.match(faqEn.faqReadinessA, /not a regulator, insurer, employer, or licensing authority/);
  });

  it("keeps the public front page free of tradie pricing and zero counters", () => {
    assert.doesNotMatch(home, /<PricingChoice/);
    assert.doesNotMatch(home, /homepagePricingFaqTitle/);
    assert.doesNotMatch(home, /Your Jobs|yourJobs|OpenJobsBoard/);
    assert.doesNotMatch(home, /liveActivityTitle|verifiedLiveNote|foundingCountsNote|marketplaceCounts/);
    assert.doesNotMatch(home, /0 verified live/);
    assert.match(home, /tradieViewer \? <TradieHomePricing \/> : null/);
  });

  it("localizes the new checklist strings in every language", () => {
    const keys = [
      "readinessChecklist",
      "readinessReset",
      "readinessProgressLabel",
      "readinessMarketplaceNote",
      "openReadinessChecklist",
      "demoOpenReadiness",
      "checkPurposePrompt",
      "clarityPlaceBody",
      "faqReadinessQ",
      "faqReadinessA",
      "openReadiness",
      "readinessHomeBody",
    ] as const;
    assert.equal(LOCALES.length, 24);
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        assert.equal(typeof dictionary[key], "string");
        assert.ok(dictionary[key].length > 0, `${locale.code} missing ${key}`);
        if (locale.code !== "en") {
          assert.notEqual(dictionary[key], en[key], `${locale.code} still English for ${key}`);
        }
      }
    }
  });
});
