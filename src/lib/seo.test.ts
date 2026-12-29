import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { OPERATOR } from "./entity.ts";
import { tradiesDirectoryCopy, tradiesDirectoryPath } from "./seo.ts";

const seoSource = readFileSync(new URL("./seo.ts", import.meta.url), "utf8");
const layoutSource = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const sitemapSource = readFileSync(new URL("./sitemap-entries.ts", import.meta.url), "utf8");
const robotsSource = readFileSync(new URL("../app/robots.ts", import.meta.url), "utf8");
const homeSource = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");

describe("SEO metadata helpers", () => {
  it("removes the global homepage canonical from the root layout", () => {
    assert.match(layoutSource, /metadataBase: new URL\(SITE_URL\)/);
    assert.match(layoutSource, /template: "%s \| Uber Tradies"/);
    assert.doesNotMatch(layoutSource, /alternates:\s*\{\s*canonical:\s*"\/"\s*\}/);
    assert.doesNotMatch(layoutSource, /url: "https:\/\/ubertradies.site"/);
  });

  it("defines self-referencing page metadata helpers", () => {
    assert.match(seoSource, /alternates: languages \? \{ canonical, languages \} : \{ canonical \}/);
    assert.match(seoSource, /SITE_URL = "https:\/\/ubertradies.site"/);
    assert.match(seoSource, /\/tradies\?q=\{search_term_string\}/);
    assert.match(seoSource, /OPERATOR\.legalName/);
    assert.match(seoSource, /OPERATOR\.contactEmail/);
    assert.match(seoSource, /Worldwide/);
    assert.match(seoSource, /alternateLocale: OG_ALTERNATE_LOCALES/);
    assert.match(layoutSource, /alternateLocale: OG_ALTERNATE_LOCALES/);
    assert.match(layoutSource, /apple-touch-icon\.png/);
    assert.match(seoSource, /local and international marketplace/);
    assert.match(seoSource, /every city and region/);
    assert.match(seoSource, /Get the right work done by qualified, licensed, and insured tradies and professionals, at the right time/);
    assert.match(layoutSource, /Get the right work done by qualified, licensed, and insured tradies and professionals, at the right time/);
  });

  it("keeps utility pages out of the public sitemap and adds lastmod", () => {
    assert.match(sitemapSource, /PUBLIC_SITEMAP_PATHS/);
    assert.match(sitemapSource, /lastModified/);
    assert.match(sitemapSource, /countryEntries/);
    assert.match(sitemapSource, /stateEntries/);
    assert.match(sitemapSource, /regionEntries/);
    assert.match(sitemapSource, /tradiesDirectoryPath\(\{ country \}\)/);
    assert.match(seoSource, /"\/tradies"/);
    assert.match(seoSource, /"\/jobs"/);
    assert.match(seoSource, /"\/markets"/);
    assert.match(seoSource, /"\/categories"/);
    assert.match(seoSource, /"\/readiness"/);
    assert.match(seoSource, /"\/how-it-works"/);
    assert.match(seoSource, /"\/faq"/);
    assert.match(seoSource, /"\/safety"/);
    assert.match(seoSource, /"\/pathways"/);
    assert.match(seoSource, /"\/contact"/);
    assert.match(seoSource, /"\/recommendations"/);
    assert.match(seoSource, /"\/jobs\/new"/);
    assert.match(seoSource, /"\/register"/);
    assert.match(seoSource, /"\/find-a-tradie"/);
    assert.match(seoSource, /"\/international-marketplace"/);
    assert.match(seoSource, /"\/privacy"/);
    const publicSitemapSlice = seoSource.slice(
      seoSource.indexOf("PUBLIC_SITEMAP_PATHS"),
      seoSource.indexOf("EXCLUDED_SITEMAP_PATHS"),
    );
    for (const path of ["/payments", "/benchmarks", "/advertise"]) {
      assert.doesNotMatch(publicSitemapSlice, new RegExp(`"${path}"`));
    }
    assert.match(seoSource, /"\/terms"/);
    assert.match(seoSource, /"\/upon"/);
    for (const path of ["/login", "/launch-status"]) {
      assert.match(seoSource, new RegExp(`"${path}"`));
      assert.doesNotMatch(
        seoSource.slice(seoSource.indexOf("PUBLIC_SITEMAP_PATHS"), seoSource.indexOf("EXCLUDED_SITEMAP_PATHS")),
        new RegExp(`"${path}"`),
      );
    }
  });

  it("keeps robots.txt focused on private areas and the public sitemap", () => {
    assert.match(robotsSource, /OAI-SearchBot/);
    assert.match(robotsSource, /ChatGPT-User/);
    assert.match(robotsSource, /GPTBot/);
    assert.match(robotsSource, /PerplexityBot/);
    assert.match(robotsSource, /Bingbot/);
    assert.match(robotsSource, /Googlebot/);
    assert.match(robotsSource, /Applebot/);
    assert.match(robotsSource, /Applebot-Extended/);
    assert.match(robotsSource, /"\/llms.txt"/);
    assert.match(robotsSource, /"\/_next\/"/);
    for (const path of ["/api/", "/dashboard", "/admin", "/pricing", "/credits", "/payments", "/benchmarks", "/advertise"]) {
      assert.match(robotsSource, new RegExp(`"${path}"`));
    }
    assert.match(robotsSource, /sitemap: "https:\/\/ubertradies.site\/sitemap.xml"/);
  });

  it("publishes homepage JSON-LD for the operator only", () => {
    assert.match(homeSource, /homepageJsonLd/);
    assert.match(homeSource, /<HomeHeroCopy[\s\S]*<PrelaunchBanner/);
    assert.match(readFileSync(new URL("../components/HomeHeroCopy.tsx", import.meta.url), "utf8"), /easyHeroTitle/);
    assert.match(
      readFileSync(new URL("../components/SiteHeader.tsx", import.meta.url), "utf8"),
      /xl:hidden[\s\S]*<DemoSwitcher/,
    );
    assert.equal(OPERATOR.legalName, "UBERTRADIES PTY LTD");
    assert.equal(OPERATOR.abn, "72 702 459 256");
    assert.equal(OPERATOR.acn, "702 459 256");
    assert.equal(OPERATOR.contactEmail, "enquiries@ubertradies.org");
    assert.equal(OPERATOR.phone, "+61 420 112 731");
    assert.match(seoSource, /contactType: "administration"/);
    assert.match(seoSource, /telephone: OPERATOR\.phone/);
    assert.doesNotMatch(seoSource, /dennis603@bot\.cue\.im/);
    assert.doesNotMatch(seoSource, /structural1964@gmail.com/);
    assert.doesNotMatch(seoSource, /81 849 194 804/);
    assert.doesNotMatch(seoSource, /Structural Landscaping/);
    assert.doesNotMatch(seoSource, /Swimming Pool Builders/);
    assert.doesNotMatch(homeSource, /structural1964@gmail.com/);
  });

  it("builds self-referencing directory canonicals for location filters", () => {
    assert.equal(tradiesDirectoryPath({ country: "New Zealand" }), "/tradies?country=New+Zealand");
    assert.equal(
      tradiesDirectoryPath({ trade: "electrical", region: "Auckland" }),
      "/tradies?trade=electrical&region=Auckland",
    );
    assert.equal(tradiesDirectoryCopy({ country: "New Zealand" }).title, "Providers in New Zealand");
    assert.equal(
      tradiesDirectoryCopy({ tradeName: "Electrical", region: "Auckland" }).title,
      "Electrical providers in Auckland",
    );
  });
});
