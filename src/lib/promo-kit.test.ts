import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { INDEXNOW_KEY, INDEXNOW_KEY_PATH, indexNowPayload } from "./indexnow.ts";
import { LOCALES } from "./i18n/locales.ts";
import { promoEn } from "./i18n/promo-en.ts";
import { getDictionary } from "./i18n/dictionaries.ts";
import { qrMatrix, qrSvg } from "./qr-svg.ts";
import {
  SEO_LANDING_PATHS,
  SEO_REGION_LANDINGS,
  SEO_REGION_SLUGS,
  SEO_TRADE_LANDINGS,
  SEO_TRADE_SLUGS,
  jobPostPath,
  regionLandingJsonLd,
  regionLandingMetadata,
  seoRegionLanding,
  seoTradeLanding,
  tradeLandingJsonLd,
  tradeLandingMetadata,
} from "./seo-landings.ts";
import { nativeSharePayload, shareLinks } from "./share.ts";
import { OPERATOR } from "./entity.ts";

const sitemapSource = readFileSync(new URL("./sitemap-entries.ts", import.meta.url), "utf8");
const seoSource = readFileSync(new URL("./seo.ts", import.meta.url), "utf8");
const advertiseSource = readFileSync(new URL("../app/advertise/page.tsx", import.meta.url), "utf8");
const promoteSource = readFileSync(new URL("../app/promote/page.tsx", import.meta.url), "utf8");
const categoriesSource = readFileSync(new URL("../app/categories/page.tsx", import.meta.url), "utf8");
const tradiesSource = readFileSync(new URL("../app/tradies/page.tsx", import.meta.url), "utf8");
const footerSource = readFileSync(new URL("../components/SiteFooter.tsx", import.meta.url), "utf8");
const indexNowScript = readFileSync(new URL("../../scripts/submit-indexnow.mjs", import.meta.url), "utf8");
const keyFile = readFileSync(new URL(`../../public/${INDEXNOW_KEY}.txt`, import.meta.url), "utf8").trim();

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

describe("SEO trade and region landings", () => {
  it("covers the requested trade and region slugs", () => {
    for (const slug of [
      "plumber",
      "electrician",
      "carpenter",
      "builder",
      "landscaper",
      "painter",
      "roofer",
      "cleaner",
      "handyman",
      "concreter",
      "tiler",
      "air-conditioning-solar",
      "gardener",
      "mechanic",
      "labourer",
      "professionals",
      "training",
    ]) {
      assert.equal(SEO_TRADE_SLUGS.includes(slug), true, slug);
      assert.ok(seoTradeLanding(slug));
    }
    for (const slug of [
      "sydney",
      "central-coast",
      "newcastle",
      "australia",
      "new-zealand",
      "united-kingdom",
      "united-states",
      "canada",
      "worldwide",
    ]) {
      assert.equal(SEO_REGION_SLUGS.includes(slug), true, slug);
      assert.ok(seoRegionLanding(slug));
    }
  });

  it("builds unique metadata, canonical paths, and operator JSON-LD", () => {
    const plumber = seoTradeLanding("plumber");
    const sydney = seoRegionLanding("sydney");
    assert.ok(plumber && sydney);
    const tradeMeta = tradeLandingMetadata(plumber);
    const regionMeta = regionLandingMetadata(sydney);
    assert.equal(tradeMeta.alternates?.canonical, "/trades/plumber");
    assert.equal(regionMeta.alternates?.canonical, "/regions/sydney");
    assert.match(String(tradeMeta.title), /Plumber/);
    assert.match(String(regionMeta.title), /Sydney/);
    const tradeLd = JSON.stringify(tradeLandingJsonLd(plumber));
    const regionLd = JSON.stringify(regionLandingJsonLd(sydney));
    for (const encoded of [tradeLd, regionLd]) {
      assert.match(encoded, /Service/);
      assert.match(encoded, /BreadcrumbList/);
      assert.match(encoded, /UBERTRADIES PTY LTD/);
      assert.match(encoded, /72 702 459 256/);
      assert.match(encoded, /702 459 256/);
      assert.doesNotMatch(encoded, /gmail\.com/);
    }
    assert.equal(jobPostPath({ trade: "plumbing", region: "Sydney" }), "/jobs/new?trade=plumbing&region=Sydney");
  });

  it("includes landing pages in the sitemap and internal links", () => {
    assert.match(sitemapSource, /seoTradeEntries/);
    assert.match(sitemapSource, /seoRegionEntries/);
    for (const path of ["/promote", "/trades", "/regions"]) {
      assert.match(seoSource, new RegExp(`"${path}"`));
    }
    assert.equal(SEO_LANDING_PATHS.includes("/trades/plumber"), true);
    assert.equal(SEO_LANDING_PATHS.includes("/regions/sydney"), true);
    assert.match(categoriesSource, /seoTradePath/);
    assert.match(tradiesSource, /seoTradePath/);
    assert.match(advertiseSource, /PromoKit/);
    assert.match(promoteSource, /PromoKit/);
    assert.match(advertiseSource, /CampaignBuilder/);
    assert.match(promoteSource, /AdCampaignPack/);
    assert.match(footerSource, /\/promote/);
    assert.equal(SEO_TRADE_LANDINGS.length >= 17, true);
    assert.equal(SEO_REGION_LANDINGS.length, 10);
  });
});

describe("Share links and QR flyer", () => {
  it("builds honest share URLs for the public site", () => {
    const links = shareLinks();
    assert.match(links.whatsapp, /wa\.me/);
    assert.match(links.facebook, /facebook\.com\/sharer/);
    assert.match(links.x, /twitter\.com\/intent\/tweet/);
    assert.match(links.linkedin, /linkedin\.com\/sharing/);
    assert.match(links.email, /^mailto:/);
    assert.match(decodeURIComponent(links.whatsapp), /https:\/\/ubertradies\.site/);
    assert.doesNotMatch(JSON.stringify(links), /gmail\.com/);
    assert.equal(nativeSharePayload().url, "https://ubertradies.site");
  });

  it("generates a local SVG QR code for the public site", () => {
    const svg = qrSvg("https://ubertradies.site");
    const matrix = qrMatrix("https://ubertradies.site");
    assert.match(svg, /^<svg /);
    assert.match(svg, /<rect /);
    assert.equal(matrix.length >= 21, true);
    assert.equal(matrix[0][0], true);
    assert.doesNotMatch(svg, /https?:\/\/(?!www\.w3\.org)/);
  });
});

describe("Promotion kit translations and compliance", () => {
  it("translates every new promo string in all 24 languages", () => {
    const keys = Object.keys(promoEn) as Array<keyof typeof promoEn>;
    assert.equal(keys.length >= 70, true);
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        assert.equal(typeof dictionary[key], "string");
        assert.ok(dictionary[key].length > 0, `${locale.code} missing ${key}`);
      }
      if (locale.code === "en") continue;
      assert.notEqual(dictionary.shareUberTradies, promoEn.shareUberTradies, locale.code);
      assert.notEqual(dictionary.seoHowBody, promoEn.seoHowBody, locale.code);
      assert.notEqual(dictionary.promoKitTitle, promoEn.promoKitTitle, locale.code);
      assert.notEqual(dictionary.seoRegisterWork, promoEn.seoRegisterWork, locale.code);
    }
  });

  it("keeps IndexNow public and unused during tests", () => {
    assert.equal(INDEXNOW_KEY, "ubertradies-site-indexnow-key");
    assert.equal(INDEXNOW_KEY_PATH, "/ubertradies-site-indexnow-key.txt");
    assert.equal(keyFile, INDEXNOW_KEY);
    const payload = indexNowPayload(["https://ubertradies.site/"]);
    assert.equal(payload.host, "ubertradies.site");
    assert.match(indexNowScript, /must not run during tests/);
    assert.match(indexNowScript, /decodeXmlEntities/);
    assert.match(indexNowScript, /extractLocs/);
    assert.doesNotMatch(indexNowScript, /npm_lifecycle_event === "build"/);
  });

  it("keeps forbidden Gmail, sole-trader, and Structural Landscaping strings out of site source", () => {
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
    assert.equal(OPERATOR.legalName, "UBERTRADIES PTY LTD");
    assert.equal(OPERATOR.abn, "72 702 459 256");
    assert.match(promoEn.promoRadioBody, /UBERTRADIES PTY LTD/);
    assert.match(promoEn.promoFlyerLead, /https:\/\/ubertradies\.site/);
  });
});
