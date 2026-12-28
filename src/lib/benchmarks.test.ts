import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  AFTER_HOURS_BENCHMARKS,
  BENCHMARK_DISCLAIMER,
  BENCHMARK_SOURCES,
  CITY_RATE_ROWS,
  LEAD_COST_BANDS,
  PRICING_TIER_TRADES,
  RATE_INDEX_TRADES,
  REQUIRED_BENCHMARK_FIGURES,
  TRADITIONAL_SHARED_LEAD_PLATFORMS,
  UBER_TRADIES_PUBLISHED_PRICING,
  filterRateIndexTrades,
  postJobHref,
  publishedBenchmarkCorpus,
  registerTradeHref,
} from "./benchmarks.ts";
import { OPERATOR } from "./entity.ts";
import { benchmarksEn } from "./i18n/benchmarks-en.ts";
import { LOCALES } from "./i18n/locales.ts";
import { getDictionary } from "./i18n/dictionaries.ts";
import { PUBLIC_SITEMAP_PATHS } from "./seo.ts";

const FORBIDDEN = [
  "ubertradies@gmail.com",
  "ubertradies.org@gmail.com",
  "structural1964@gmail.com",
  "81 849 194 804",
  "59 633 765 992",
  "633 765 992",
  "350632C",
  "Structural Landscaping",
  "free quotes",
  "free quote",
];

const pageSource = readFileSync(new URL("../app/benchmarks/page.tsx", import.meta.url), "utf8");
const hubSource = readFileSync(new URL("../components/BenchmarksHub.tsx", import.meta.url), "utf8");
const headerSource = readFileSync(new URL("../components/SiteHeader.tsx", import.meta.url), "utf8");
const footerSource = readFileSync(new URL("../components/SiteFooter.tsx", import.meta.url), "utf8");
const paymentsSource = readFileSync(new URL("../app/payments/page.tsx", import.meta.url), "utf8");
const tradiesSource = readFileSync(new URL("../app/tradies/page.tsx", import.meta.url), "utf8");
const postJobLayout = readFileSync(new URL("../app/jobs/new/layout.tsx", import.meta.url), "utf8");
const pricingAlias = readFileSync(new URL("../app/pricing/page.tsx", import.meta.url), "utf8");
const postJobAlias = readFileSync(new URL("../app/post-job/page.tsx", import.meta.url), "utf8");
const seoSource = readFileSync(new URL("./seo.ts", import.meta.url), "utf8");
const llms = readFileSync(new URL("../../public/llms.txt", import.meta.url), "utf8");
const packDir = new URL("./i18n/benchmarks-packs/", import.meta.url);

describe("Australian tradie benchmarks hub", () => {
  it("keeps only the verified 2026 published figures and source attributions", () => {
    const corpus = publishedBenchmarkCorpus();
    for (const figure of REQUIRED_BENCHMARK_FIGURES) {
      assert.equal(corpus.includes(figure), true, figure);
    }
    assert.equal(RATE_INDEX_TRADES.length, 14);
    assert.equal(CITY_RATE_ROWS.length, 7);
    assert.equal(PRICING_TIER_TRADES.length, 12);
    assert.equal(LEAD_COST_BANDS.length, 6);
    assert.equal(
      BENCHMARK_SOURCES.webBlend,
      "Source: Web Blend — Australian Trade Rates and Call-Out Fee Index 2026 (updated Oct 2026; Award minimums effective 1 July 2026 from Fair Work Ombudsman)",
    );
    assert.equal(BENCHMARK_SOURCES.tradieScaler, "Source: Tradie Scaler — Australian Tradie Pricing Benchmarks (May 2026)");
    assert.equal(
      BENCHMARK_SOURCES.clickSmith,
      "Source: ClickSmith — 2026 Australian Tradie Lead-Cost Benchmarks (updated Nov 2026) & published marketplace models",
    );
    assert.equal(
      BENCHMARK_DISCLAIMER,
      "Indicative third-party market benchmarks for reference only; actual quotes and competitor plans vary and should be verified directly.",
    );
    assert.equal(AFTER_HOURS_BENCHMARKS.standardCallOut, "$85–$150");
    assert.equal(AFTER_HOURS_BENCHMARKS.afterHours, "1.5× standard rate");
    assert.equal(TRADITIONAL_SHARED_LEAD_PLATFORMS.membership, "$139–$649/month + GST membership");
    assert.equal(UBER_TRADIES_PUBLISHED_PRICING.annualUnlimited, "A$1,200 + GST / 12 months");
    assert.equal(UBER_TRADIES_PUBLISHED_PRICING.yearlyFrom, "A$30 + GST / year (Lite, 55 credits)");
    assert.equal(UBER_TRADIES_PUBLISHED_PRICING.yearlyTo, "A$600 + GST / year (Platinum, 850 credits)");
    assert.match(benchmarksEn.benchmarksFaq4A, /yearly lead credit packs from A\$30 \+ GST\/year up to A\$600 \+ GST\/year/);
    assert.doesNotMatch(benchmarksEn.benchmarksFaq4A, /monthly/i);
    assert.match(benchmarksEn.benchmarksFaq3A, /\$139–\$649\/month \+ GST/);
    assert.equal(RATE_INDEX_TRADES.find((trade) => trade.id === "electrician")?.typicalHourly, "$115");
    assert.equal(CITY_RATE_ROWS.find((row) => row.tradeId === "cleaner")?.rates.Sydney, "$62.40");
    assert.equal(PRICING_TIER_TRADES.find((trade) => trade.id === "tiler")?.premium, "$110–$150+/sqm");
  });

  it("filters trades and builds post-job and register CTAs", () => {
    const electricians = filterRateIndexTrades("electrician");
    assert.equal(electricians.length, 1);
    assert.equal(electricians[0]?.id, "electrician");
    assert.equal(postJobHref("electrical", "electrician"), "/post-job?trade=electrical&specialty=electrician");
    assert.equal(
      registerTradeHref("electrical", "electrician"),
      "/register?role=provider&trade=electrical&specialty=electrician",
    );
    assert.match(hubSource, /benchmarksPostTradeJob/);
    assert.match(hubSource, /benchmarksJoinTrade/);
    assert.match(hubSource, /postJobHref/);
    assert.match(hubSource, /registerTradeHref/);
  });

  it("publishes /benchmarks with JSON-LD, sitemap, navigation, and inbound links", () => {
    assert.equal(PUBLIC_SITEMAP_PATHS.includes("/benchmarks"), false);
    assert.match(seoSource, /benchmarksPageJsonLd/);
    assert.match(seoSource, /"WebPage"/);
    assert.match(seoSource, /"FAQPage"/);
    assert.match(pageSource, /path: "\/benchmarks"/);
    assert.match(pageSource, /benchmarksPageJsonLd/);
    assert.match(headerSource, /href: "\/benchmarks"/);
    assert.match(footerSource, /href="\/benchmarks"/);
    assert.match(paymentsSource, /BenchmarksCta/);
    assert.match(tradiesSource, /BenchmarksCta/);
    assert.match(postJobLayout, /BenchmarksCta/);
    assert.match(pricingAlias, /canonical: "\/payments"/);
    assert.match(postJobAlias, /jobs\/new\/page/);
    assert.doesNotMatch(llms, /https:\/\/ubertradies\.site\/benchmarks/);
    assert.doesNotMatch(llms, /A\$\s*\d/);
    assert.equal(OPERATOR.legalName, "UBERTRADIES PTY LTD");
    assert.equal(OPERATOR.abn, "72 702 459 256");
    assert.equal(OPERATOR.acn, "702 459 256");
    assert.equal(OPERATOR.phone, "+61 420 112 731");
  });

  it("translates every benchmark string in all 24 languages without missing pack keys", () => {
    const keys = Object.keys(benchmarksEn) as Array<keyof typeof benchmarksEn>;
    assert.equal(keys.length, 84);
    const packs = readdirSync(packDir).filter((name) => name.endsWith(".json"));
    assert.equal(packs.length, 23);
    for (const file of packs) {
      const pack = JSON.parse(readFileSync(new URL(file, packDir), "utf8")) as Record<string, string>;
      for (const key of keys) {
        assert.equal(typeof pack[key], "string", `${file} missing ${key}`);
        assert.ok(pack[key].trim().length > 0, `${file} empty ${key}`);
        assert.notEqual(pack[key], benchmarksEn[key], `${file} still English for ${key}`);
      }
      assert.match(pack.benchmarksPostTradeJob, /\{trade\}/);
      assert.match(pack.benchmarksJoinTrade, /\{trade\}/);
      assert.match(benchmarksEn.benchmarksPostTradeJob, /\{article\}/);
      assert.match(benchmarksEn.benchmarksJoinTrade, /\{article\}/);
      assert.match(pack.benchmarksOperatorNote, /\{entity\}/);
      assert.match(pack.benchmarksOperatorNote, /\{abn\}/);
      assert.match(pack.benchmarksOperatorNote, /\{acn\}/);
      assert.match(pack.benchmarksFaq1A, /\$115/);
      assert.match(pack.benchmarksSourceWebBlend, /Web Blend/);
      assert.match(pack.benchmarksSourceTradieScaler, /Tradie Scaler/);
      assert.match(pack.benchmarksSourceClickSmith, /ClickSmith/);
    }
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        assert.equal(typeof dictionary[key], "string");
        assert.ok(dictionary[key].length > 0, `${locale.code} missing ${key}`);
      }
      if (locale.code === "en") continue;
      assert.notEqual(dictionary.navBenchmarks, benchmarksEn.navBenchmarks, locale.code);
      assert.notEqual(dictionary.benchmarksPageTitle, benchmarksEn.benchmarksPageTitle, locale.code);
      assert.notEqual(dictionary.benchmarksCtaBanner, benchmarksEn.benchmarksCtaBanner, locale.code);
      assert.notEqual(dictionary.benchmarksDisclaimer, benchmarksEn.benchmarksDisclaimer, locale.code);
    }
  });

  it("keeps forbidden operator strings out of benchmark sources", () => {
    const sources = [pageSource, hubSource, publishedBenchmarkCorpus(), JSON.stringify(benchmarksEn), llms];
    for (const source of sources) {
      for (const needle of FORBIDDEN) {
        assert.equal(source.includes(needle), false, needle);
      }
      assert.doesNotMatch(source, /gmail\.com/);
    }
  });
});
