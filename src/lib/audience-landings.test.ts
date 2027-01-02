import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  AUDIENCE_LANDING_PATHS,
  AUDIENCE_LANDINGS,
  audienceLandingByPath,
  audienceLandingJsonLd,
  audienceLandingMetadata,
} from "./audience-landings.ts";
import { audienceEn } from "./i18n/audience-en.ts";
import { LOCALES } from "./i18n/locales.ts";
import { getDictionary } from "./i18n/dictionaries.ts";
import { PUBLIC_SITEMAP_PATHS } from "./seo.ts";
import { tradeLandingDescription, seoTradeLanding } from "./seo-landings.ts";
import { specialtyBySlug, specialtyLandingDescription } from "./specialties.ts";

const homeSource = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const heroSource = readFileSync(new URL("../components/HomeHeroCopy.tsx", import.meta.url), "utf8");
const listingsSource = readFileSync(new URL("../components/HomeFreeListings.tsx", import.meta.url), "utf8");
const headerSource = readFileSync(new URL("../components/SiteHeader.tsx", import.meta.url), "utf8");
const footerSource = readFileSync(new URL("../components/SiteFooter.tsx", import.meta.url), "utf8");
const llms = readFileSync(new URL("../../public/llms.txt", import.meta.url), "utf8");
const robotsSource = readFileSync(new URL("../app/robots.ts", import.meta.url), "utf8");

const FORBIDDEN = [
  "free quotes",
  "free quote",
  "structural1964@gmail.com",
  "Structural Landscaping",
  "81 849 194 804",
];

describe("Audience landing pages", () => {
  it("publishes eight indexable audience routes with metadata, JSON-LD, and live CTAs", () => {
    assert.equal(AUDIENCE_LANDING_PATHS.length, 8);
    for (const path of AUDIENCE_LANDING_PATHS) {
      const landing = audienceLandingByPath(path);
      assert.ok(landing, path);
      const pageFile = new URL(`../app${path}/page.tsx`, import.meta.url);
      assert.equal(existsSync(pageFile), true, path);
      const pageSource = readFileSync(pageFile, "utf8");
      assert.match(pageSource, /audienceLandingMetadata/);
      assert.match(pageSource, /AudienceLandingView/);
      const metadata = audienceLandingMetadata(landing);
      assert.equal(metadata.alternates?.canonical, path);
      assert.equal(typeof metadata.title, "string");
      assert.ok(String(metadata.description).length > 40, path);
      const jsonLd = JSON.stringify(audienceLandingJsonLd(landing));
      assert.match(jsonLd, /UBERTRADIES PTY LTD/);
      assert.match(jsonLd, /BreadcrumbList/);
      assert.equal(PUBLIC_SITEMAP_PATHS.includes(path), true, path);
      assert.match(llms, new RegExp(`https://ubertradies\\.site${path}`));
      for (const needle of FORBIDDEN) {
        assert.equal(pageSource.includes(needle), false, `${path} ${needle}`);
        assert.equal(jsonLd.includes(needle), false, `${path} json ${needle}`);
      }
      assert.doesNotMatch(jsonLd, /A\$\s*\d/);
      assert.doesNotMatch(String(metadata.description), /free quotes/i);
    }
    assert.equal(AUDIENCE_LANDINGS.find((item) => item.path === "/post-a-job")?.primaryHref, "/jobs/new");
    assert.equal(
      AUDIENCE_LANDINGS.find((item) => item.path === "/register-your-business")?.primaryHref,
      "/register?role=provider",
    );
    assert.equal(AUDIENCE_LANDINGS.find((item) => item.path === "/find-work")?.secondaryHref, "/jobs");
    const professional = AUDIENCE_LANDINGS.find((item) => item.path === "/professional-services");
    const training = AUDIENCE_LANDINGS.find((item) => item.path === "/training-and-skills");
    assert.equal(professional?.primaryHref, "/categories#professional");
    assert.equal(professional?.secondaryHref, "/jobs/new");
    assert.equal(professional?.registerHref, "/register?role=provider");
    assert.equal(training?.primaryHref, "/categories#training");
    assert.equal(training?.secondaryHref, "/jobs/new");
    assert.doesNotMatch(JSON.stringify([professional, training]), /architecture-design|english-teaching/);
  });

  it("keeps homepage conversion highlights without cluttering the header or hero", () => {
    assert.match(heroSource, /easyHeroTitle/);
    assert.match(heroSource, /HomeQuickSearch/);
    assert.doesNotMatch(headerSource, /find-a-tradie/);
    assert.match(listingsSource, /homeRecruitTitle/);
    assert.match(listingsSource, /role === "tradie" \? "editProfile" : "homeRegisterBusiness"/);
    assert.match(listingsSource, /foundingCampaignCta/);
    assert.match(homeSource, /HomeAudienceGuides/);
    assert.match(homeSource, /HomeFreeListings/);
    assert.match(footerSource, /href="\/find-a-tradie"/);
    assert.match(footerSource, /href="\/international-marketplace"/);
    assert.equal(
      audienceEn.homePositioningLine,
      "The Worldwide Marketplace for Trades, Skills and Services — Starting in Australia, connecting the world",
    );
    assert.equal(audienceEn.homeValueRegister, "Register for free");
    assert.equal(audienceEn.homeValuePost, "Post a job for free");
    assert.equal(audienceEn.homeValueFind, "Find work and connect with customers");
  });

  it("translates audience copy in every supported language and describes worldwide coverage", () => {
    const keys = Object.keys(audienceEn) as Array<keyof typeof audienceEn>;
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        assert.equal(typeof dictionary[key], "string");
        assert.ok(dictionary[key].length > 0, `${locale.code} ${key}`);
      }
      if (locale.code === "en") continue;
      assert.notEqual(dictionary.homePositioningLine, audienceEn.homePositioningLine, locale.code);
      assert.notEqual(dictionary.findTradieTitle, audienceEn.findTradieTitle, locale.code);
      assert.notEqual(dictionary.internationalProposedNz, audienceEn.internationalProposedNz, locale.code);
    }
    assert.match(audienceEn.internationalOverview, /any country/);
    assert.match(audienceEn.internationalOverview, /New Zealand, the United Kingdom, the United States, and Canada/);
    assert.match(audienceEn.internationalNoOffices, /does not claim local offices/);
    assert.match(audienceEn.postAJobLead, /post a job for free/i);
    assert.doesNotMatch(JSON.stringify(audienceEn), /free quotes/i);
  });

  it("keeps robots-disallowed pricing pages out of the public sitemap", () => {
    for (const path of ["/advertise", "/payments", "/benchmarks"]) {
      assert.equal(PUBLIC_SITEMAP_PATHS.includes(path as (typeof PUBLIC_SITEMAP_PATHS)[number]), false, path);
      assert.match(robotsSource, new RegExp(`"${path}"`));
      assert.doesNotMatch(llms, new RegExp(`https://ubertradies\\.site${path}`));
    }
  });

  it("keeps trade and specialty landing descriptions location-aware and search-friendly", () => {
    const plumber = seoTradeLanding("plumber");
    assert.ok(plumber);
    const tradeDescription = tradeLandingDescription(plumber);
    assert.match(tradeDescription, /every city and region/);
    assert.match(tradeDescription, /Post a job for free/);
    assert.ok(tradeDescription.length <= 160, tradeDescription);
    assert.doesNotMatch(tradeDescription, /free quotes/i);
    assert.doesNotMatch(tradeDescription, /…/);
    const specialty = specialtyBySlug("plumber");
    assert.ok(specialty);
    const specialtyDescription = specialtyLandingDescription(specialty);
    assert.match(specialtyDescription, /every city and region/);
    assert.ok(specialtyDescription.length <= 160, specialtyDescription);
    assert.doesNotMatch(specialtyDescription, /…/);
    assert.doesNotMatch(specialtyDescription, /A\$\s*\d/);
  });
});
