import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { FAQ_ITEMS, FAQ_SECTIONS } from "./faq.ts";
import { faqEn } from "./i18n/faq-en.ts";
import { LOCALES } from "./i18n/locales.ts";
import { getDictionary } from "./i18n/dictionaries.ts";
import { PUBLIC_SITEMAP_PATHS, faqPageJsonLd } from "./seo.ts";

const faqPage = readFileSync(new URL("../app/faq/page.tsx", import.meta.url), "utf8");
const faqBoard = readFileSync(new URL("../components/FaqBoard.tsx", import.meta.url), "utf8");
const header = readFileSync(new URL("../components/SiteHeader.tsx", import.meta.url), "utf8");
const footer = readFileSync(new URL("../components/SiteFooter.tsx", import.meta.url), "utf8");
const seoSource = readFileSync(new URL("./seo.ts", import.meta.url), "utf8");
const sitemapEntries = readFileSync(new URL("./sitemap-entries.ts", import.meta.url), "utf8");
const packDir = new URL("./i18n/faq-packs/", import.meta.url);

const FORBIDDEN = [
  "ubertradies@gmail.com",
  "ubertradies.org@gmail.com",
  "structural1964@gmail.com",
  "81 849 194 804",
  "59 633 765 992",
  "633 765 992",
  "350632C",
  "Structural Landscaping",
];

const YEARLY_PRICES = [
  "Lite A$30 + GST / year (55 credits)",
  "Starter A$80 + GST / year (155 credits)",
  "Advanced A$200 + GST / year (310 credits)",
  "Premium A$400 + GST / year (595 credits)",
  "Platinum A$600 + GST / year (850 credits)",
  "Annual Unlimited Lead Pack is A$1,200 + GST / year",
];

describe("FAQ page", () => {
  it("publishes a searchable collapsible /faq page with CTAs and FAQPage JSON-LD", () => {
    assert.match(faqPage, /path: "\/faq"/);
    assert.match(faqPage, /faqPageJsonLd/);
    assert.match(faqPage, /FaqBoard/);
    assert.match(faqBoard, /type="search"/);
    assert.match(faqBoard, /tokens\.every/);
    assert.match(faqBoard, /searchOpenIds\[item\.id\] !== false/);
    assert.match(faqBoard, /setSearchOpenIds\(\{\}\)/);
    assert.match(faqBoard, /<details/);
    assert.match(faqBoard, /href="\/post-job"/);
    assert.match(faqBoard, /href="\/register"/);
    assert.match(faqBoard, /href="\/pricing"/);
    assert.match(faqBoard, /href="\/benchmarks"/);
    assert.match(faqBoard, /href="\/contact"/);
    assert.equal(FAQ_SECTIONS.length, 3);
    assert.equal(FAQ_ITEMS.length, 15);
    assert.equal(FAQ_ITEMS.some((item) => item.id === "readiness"), true);
    assert.match(faqBoard, /href="\/readiness"/);

    const jsonLd = faqPageJsonLd();
    const encoded = JSON.stringify(jsonLd);
    assert.match(encoded, /FAQPage/);
    assert.match(encoded, /https:\/\/ubertradies.site\/faq/);
    assert.match(encoded, /How does posting a job on ubertradies.site work/);
    assert.match(encoded, /UBERTRADIES PTY LTD/);
    assert.doesNotMatch(encoded, /Lite A\$30 \+ GST/);
    assert.equal(jsonLd["@graph"].some((node) => node["@type"] === "FAQPage"), true);
    const tradieJsonLd = JSON.stringify(faqPageJsonLd(true));
    assert.match(tradieJsonLd, /Lite A\$30 \+ GST/);
  });

  it("adds /faq to header, footer, and the public sitemap", () => {
    assert.match(header, /href: "\/faq"/);
    assert.match(footer, /href="\/faq"/);
    assert.equal(PUBLIC_SITEMAP_PATHS.includes("/faq"), true);
    assert.match(seoSource, /"\/faq"/);
    assert.match(sitemapEntries, /PUBLIC_SITEMAP_PATHS/);
  });

  it("uses yearly lead credit pack pricing and not monthly pack wording", () => {
    for (const price of YEARLY_PRICES) {
      assert.match(faqEn.faqYearlyPacksA, new RegExp(price.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    }
    assert.match(faqEn.faqYearlyPacksA, /unlimited lead releases, unlimited postcodes, and unlimited service radiuses/);
    assert.doesNotMatch(faqEn.faqYearlyPacksA, /\/ month/);
    assert.doesNotMatch(faqEn.faqYearlyPacksA, /monthly/i);
    const ledger = readFileSync(new URL("./credit-ledger.ts", import.meta.url), "utf8");
    const alerts = readFileSync(new URL("./job-alerts.ts", import.meta.url), "utf8");
    const queries = readFileSync(new URL("./queries.ts", import.meta.url), "utf8");
    for (const source of [ledger, alerts, queries]) {
      assert.match(source, /interval '12 months'/);
      assert.match(source, /yearly-lite|YEARLY_LEAD_PACK/);
    }
    assert.match(ledger, /LEGACY_LEAD_PACK_IDS/);
    assert.match(ledger, /interval '31 days'/);
    assert.match(alerts, /interval '31 days'/);
    assert.match(queries, /interval '31 days'/);
    assert.match(faqEn.faqPayPerLeadA, /10% off advertised pay-per-lead prices/);
    assert.match(faqEn.faqPayPerLeadA, /30-minute priority window/);
    assert.match(faqEn.faqCreditDecayA, /drops by 1 credit per day until it becomes a free lead/);
    assert.match(faqEn.faqCurrenciesA, /any currency supported by Stripe/);
    assert.match(faqEn.faqQuotesUpdatesA, /Email, SMS, or Both/);
    assert.match(faqEn.faqLeadAlertsA, /Email, SMS, or Both/);
  });

  it("keeps operator, UPON, and official contact facts exact", () => {
    assert.match(faqEn.faqOperatorA, /UBERTRADIES PTY LTD/);
    assert.match(faqEn.faqOperatorA, /ABN 72 702 459 256/);
    assert.match(faqEn.faqOperatorA, /ACN 702 459 256/);
    assert.match(faqEn.faqUponA, /10% of all proceeds/);
    assert.match(faqEn.faqUponA, /UPON \(United People of Nations\)/);
    assert.match(faqEn.faqUponA, /not yet registered/);
    assert.match(faqEn.faqUponA, /completely unaffiliated with the United Nations in any way, shape, or form/);
    assert.match(
      faqEn.faqUponA,
      /UPON \(United People of Nations\) is an independent initiative of Ubertradies founder Andrew Bibby\. It has no connection with the United Nations\./,
    );
    assert.equal("faqLegalReviewQ" in faqEn, false);
    assert.equal("faqLegalReviewA" in faqEn, false);
    assert.doesNotMatch(faqEn.faqSectionAbout, /legal review/i);
    assert.equal(FAQ_ITEMS.some((item) => item.id === "legal-review"), false);
    assert.match(faqEn.faqContactA, /\+61 420 112 731/);
    for (const email of [
      "enquiries@ubertradies.org",
      "help@ubertradies.org",
      "support@ubertradies.org",
      "admin@ubertradies.org",
      "operations@ubertradies.org",
      "andybibby@ubertradies.org",
    ]) {
      assert.match(faqEn.faqContactA, new RegExp(email.replace(".", "\\.")));
    }
  });

  it("localizes FAQ navigation, headings, and answers in every language", () => {
    const keys = Object.keys(faqEn);
    const packs = readdirSync(packDir).filter((name) => name.endsWith(".json"));
    assert.equal(packs.length, 23);
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        const value = dictionary[key as keyof typeof dictionary];
        assert.equal(typeof value, "string");
        assert.ok(value.length > 0, `${locale.code} missing ${key}`);
      }
      if (locale.code === "en") continue;
      assert.notEqual(dictionary.faqPageTitle, faqEn.faqPageTitle);
      assert.notEqual(dictionary.faqSectionCustomers, faqEn.faqSectionCustomers);
      assert.notEqual(dictionary.faqPostJobA, faqEn.faqPostJobA);
      assert.match(dictionary.faqYearlyPacksA, /A\$30 \+ GST/);
      assert.match(dictionary.faqYearlyPacksA, /A\$1,200 \+ GST/);
      assert.match(dictionary.faqOperatorA, /UBERTRADIES PTY LTD/);
      assert.equal("faqLegalReviewA" in dictionary, false);
      assert.match(dictionary.faqSectionAbout, /UBERTRADIES PTY LTD/);
      assert.match(dictionary.faqSectionAbout, /UPON/);
      assert.match(dictionary.faqUponA, /UPON \(United People of Nations\)/);
      assert.doesNotMatch(dictionary.faqYearlyPacksA, /\/ month/);
    }
  });

  it("keeps forbidden entity strings out of FAQ source and copy", () => {
    const sources = [faqPage, faqBoard, JSON.stringify(faqEn)];
    for (const file of readdirSync(packDir)) {
      sources.push(readFileSync(new URL(file, packDir), "utf8"));
    }
    for (const source of sources) {
      for (const needle of FORBIDDEN) {
        assert.equal(source.includes(needle), false, needle);
      }
      assert.doesNotMatch(source, /gmail\.com/);
    }
  });
});
