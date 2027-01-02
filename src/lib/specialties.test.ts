import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { TRADES, isTradeSlug } from "./constants.ts";
import { LOCALES } from "./i18n/locales.ts";
import { promoEn } from "./i18n/promo-en.ts";
import { getDictionary } from "./i18n/dictionaries.ts";
import { SEO_TRADE_SLUGS, seoTradeLanding } from "./seo-landings.ts";
import {
  CORE_SPECIALTIES,
  CORE_SPECIALTY_SLUGS,
  SPECIALTIES,
  SPECIALTY_LETTERS,
  SPECIALTY_SECTOR_IDS,
  SPECIALTY_SLUGS,
  TRADE_LANDING_SLUGS,
  relatedSpecialties,
  resolveTradeSelection,
  searchSpecialties,
  specialtiesForSector,
  specialtyBySlug,
  specialtyJobPath,
  specialtyLandingJsonLd,
  specialtyLandingMetadata,
  specialtyPath,
  specialtyRegisterPath,
} from "./specialties.ts";

const sitemapSource = readFileSync(new URL("./sitemap-entries.ts", import.meta.url), "utf8");
const tradesPageSource = readFileSync(new URL("../app/trades/page.tsx", import.meta.url), "utf8");
const categoriesPageSource = readFileSync(new URL("../app/categories/page.tsx", import.meta.url), "utf8");
const pathwaysPageSource = readFileSync(new URL("../app/pathways/page.tsx", import.meta.url), "utf8");
const tradeSlugSource = readFileSync(new URL("../app/trades/[slug]/page.tsx", import.meta.url), "utf8");
const directorySource = readFileSync(new URL("../components/SpecialtyDirectory.tsx", import.meta.url), "utf8");
const pickerSource = readFileSync(new URL("../components/SpecialtyPicker.tsx", import.meta.url), "utf8");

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

function walk(dir: URL, files: URL[] = []): URL[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const next = new URL(`${entry.name}${entry.isDirectory() ? "/" : ""}`, dir);
    if (entry.isDirectory()) walk(next, files);
    else files.push(next);
  }
  return files;
}

describe("A-Z specialty catalog", () => {
  it("lists 280+ unique specialties mapped to existing parent categories", () => {
    assert.equal(CORE_SPECIALTIES.length, 170);
    assert.equal(SPECIALTIES.length >= 280, true);
    assert.equal(new Set(SPECIALTY_SLUGS).size, SPECIALTY_SLUGS.length);
    for (const slug of CORE_SPECIALTY_SLUGS) {
      assert.ok(specialtyBySlug(slug), slug);
    }
    for (const item of SPECIALTIES) {
      assert.equal(isTradeSlug(item.parentCategory), true, item.slug);
      assert.ok(item.name.length > 0, item.slug);
      assert.ok(item.description.length > 0, item.slug);
      assert.ok(item.keywords.length > 0, item.slug);
      assert.ok(item.jobExamples.length > 0, item.slug);
      assert.equal(typeof item.licenceReminder, "boolean");
      assert.equal(SPECIALTY_SECTOR_IDS.includes(item.sector), true, item.slug);
    }
    for (const required of [
      "bricklaying-blocklaying",
      "waterproofing",
      "plumber",
      "electrician",
      "other-lawful-skill",
      "registered-nurse",
      "ndis-support-worker",
      "ndis-positive-behaviour-support",
      "first-aid-cpr-training",
      "general-practitioner-family-medicine",
      "solicitor-commercial-lawyer",
    ]) {
      assert.ok(specialtyBySlug(required), required);
    }
  });

  it("covers medical, disability, professions, and training sectors", () => {
    assert.equal(specialtiesForSector("medical").length >= 30, true);
    assert.equal(specialtiesForSector("disability").length >= 15, true);
    assert.equal(specialtiesForSector("professions").length >= 40, true);
    assert.equal(specialtiesForSector("training").length >= 20, true);
    assert.equal(specialtiesForSector("trades").length >= 70, true);
    assert.equal(specialtiesForSector("labour").length >= 20, true);
    assert.equal(specialtyBySlug("ndis-positive-behaviour-support")?.sector, "disability");
    assert.equal(specialtyBySlug("first-aid-cpr-training")?.sector, "training");
    assert.equal(specialtyBySlug("cardiology")?.sector, "medical");
    assert.equal(specialtyBySlug("architect")?.sector, "professions");
    assert.equal(searchSpecialties("ndis", SPECIALTIES, "disability").length >= 5, true);
    assert.equal(searchSpecialties("physio", SPECIALTIES, "medical").some((item) => item.slug === "physiotherapy"), true);
  });

  it("keeps every existing parent category slug and the original 17 trade guides", () => {
    assert.equal(TRADES.length >= 40, true);
    for (const slug of SEO_TRADE_SLUGS) {
      assert.ok(seoTradeLanding(slug), slug);
      assert.equal(TRADE_LANDING_SLUGS.includes(slug), true, slug);
    }
    assert.equal(SEO_TRADE_SLUGS.length, 17);
  });

  it("searches by specialty name, parent category, and keywords", () => {
    assert.equal(searchSpecialties("bricklaying").some((item) => item.slug === "bricklaying-blocklaying"), true);
    assert.equal(searchSpecialties("waterproof").some((item) => item.slug === "waterproofing"), true);
    assert.equal(searchSpecialties("Plumbing").some((item) => item.slug === "plumber"), true);
    assert.equal(searchSpecialties("ndis").length >= 3, true);
    assert.equal(SPECIALTY_LETTERS.join(""), "ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  });

  it("resolves specialty and trade query params onto parent categories", () => {
    assert.deepEqual(resolveTradeSelection({ specialty: "waterproofing" }), {
      trade: "building",
      specialty: specialtyBySlug("waterproofing"),
    });
    assert.equal(resolveTradeSelection({ trade: "bricklaying-blocklaying" }).trade, "building");
    assert.equal(resolveTradeSelection({ trade: "plumbing" }).trade, "plumbing");
    assert.equal(resolveTradeSelection({ specialty: "ndis-positive-behaviour-support" }).trade, "ndis-allied-health");
    assert.equal(specialtyJobPath(specialtyBySlug("waterproofing")!), "/jobs/new?trade=building&specialty=waterproofing");
    assert.equal(
      specialtyRegisterPath(specialtyBySlug("bricklaying-blocklaying")!),
      "/register?role=provider&trade=building&specialty=bricklaying-blocklaying",
    );
  });

  it("builds unique specialty metadata, JSON-LD, and related family links", () => {
    const waterproofing = specialtyBySlug("waterproofing");
    assert.ok(waterproofing);
    const meta = specialtyLandingMetadata(waterproofing);
    assert.equal(meta.alternates?.canonical, "/trades/waterproofing");
    assert.match(String(meta.title), /Waterproofing/);
    const encoded = JSON.stringify(specialtyLandingJsonLd(waterproofing));
    assert.match(encoded, /Service/);
    assert.match(encoded, /BreadcrumbList/);
    assert.match(encoded, /UBERTRADIES PTY LTD/);
    assert.match(encoded, /72 702 459 256/);
    assert.doesNotMatch(encoded, /gmail\.com/);
    assert.equal(relatedSpecialties(waterproofing).every((item) => item.parentCategory === "building"), true);
    assert.equal(specialtyPath("bricklaying-blocklaying"), "/trades/bricklaying-blocklaying");
    const pbs = specialtyBySlug("ndis-positive-behaviour-support");
    assert.ok(pbs);
    assert.equal(specialtyLandingMetadata(pbs).alternates?.canonical, "/trades/ndis-positive-behaviour-support");
    assert.match(JSON.stringify(specialtyLandingJsonLd(pbs)), /UBERTRADIES PTY LTD/);
  });

  it("includes specialty landing pages in the sitemap and directory UI", () => {
    assert.match(sitemapSource, /specialtyEntries/);
    assert.match(sitemapSource, /SPECIALTIES/);
    assert.match(tradesPageSource, /SpecialtyDirectory/);
    assert.match(categoriesPageSource, /SpecialtyDirectory/);
    assert.match(categoriesPageSource, /DisabilitySchemesNotice/);
    assert.match(pathwaysPageSource, /DisabilitySchemesNotice/);
    assert.match(tradeSlugSource, /TRADE_LANDING_SLUGS/);
    assert.match(tradeSlugSource, /specialtyBySlug/);
    assert.match(directorySource, /sector-pills/);
    assert.match(directorySource, /searchSpecialties\(query, SPECIALTIES, sector\)/);
    assert.match(pickerSource, /specialtiesGroupedBySector/);
    for (const item of SPECIALTIES) {
      assert.equal(TRADE_LANDING_SLUGS.includes(item.slug), true, item.slug);
      assert.equal(specialtyPath(item.slug), `/trades/${item.slug}`);
    }
  });

  it("localizes new specialty UI labels in all 24 languages", () => {
    const keys = [
      "specialtyDirectoryTitle",
      "specialtySearchLabel",
      "specialtyPickerLabel",
      "registerSpecialtyLead",
      "sectorFilterLabel",
      "sectorAll",
      "sectorMedical",
      "sectorDisability",
      "disabilitySchemesTitle",
      "disabilitySchemesDisclaimer",
      "specialtyCount",
    ] as const;
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        assert.equal(typeof dictionary[key], "string");
        assert.ok(dictionary[key].length > 0, `${locale.code} missing ${key}`);
      }
      if (locale.code === "en") continue;
      assert.notEqual(dictionary.specialtyDirectoryTitle, promoEn.specialtyDirectoryTitle, locale.code);
      assert.notEqual(dictionary.specialtySearchLabel, promoEn.specialtySearchLabel, locale.code);
      assert.notEqual(dictionary.sectorMedical, promoEn.sectorMedical, locale.code);
      assert.notEqual(dictionary.sectorDisability, promoEn.sectorDisability, locale.code);
      assert.notEqual(dictionary.disabilitySchemesTitle, promoEn.disabilitySchemesTitle, locale.code);
      assert.match(dictionary.specialtyCount, /\{count\}/);
      assert.match(dictionary.specialtyCount, /\{total\}/);
    }
  });

  it("keeps forbidden entity strings out of non-test site source", () => {
    const roots = [
      new URL("../", import.meta.url),
      new URL("../../public/", import.meta.url),
      new URL("../../scripts/", import.meta.url),
    ];
    const files = roots.flatMap((root) => walk(root)).filter((file) => {
      const path = file.pathname;
      return !path.endsWith(".test.ts") && !path.includes("/demos/");
    });
    for (const file of files) {
      if (!/\.(ts|tsx|txt|mjs|json|css|svg)$/.test(file.pathname)) continue;
      const source = readFileSync(file, "utf8");
      for (const needle of FORBIDDEN) {
        assert.equal(source.includes(needle), false, `${file.pathname} contains ${needle}`);
      }
    }
  });
});
