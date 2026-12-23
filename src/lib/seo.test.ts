import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { OPERATOR } from "./entity.ts";

const seoSource = readFileSync(new URL("./seo.ts", import.meta.url), "utf8");
const layoutSource = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const sitemapSource = readFileSync(new URL("../app/sitemap.ts", import.meta.url), "utf8");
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
    assert.match(seoSource, /alternates: \{ canonical: path \}/);
    assert.match(seoSource, /SITE_URL = "https:\/\/ubertradies.site"/);
    assert.match(seoSource, /\/tradies\?q=\{search_term_string\}/);
    assert.match(seoSource, /OPERATOR\.legalName/);
    assert.match(seoSource, /OPERATOR\.contactEmail/);
    assert.match(seoSource, /Worldwide/);
  });

  it("keeps utility pages out of the public sitemap and adds lastmod", () => {
    assert.match(sitemapSource, /PUBLIC_SITEMAP_PATHS/);
    assert.match(sitemapSource, /lastModified/);
    assert.match(seoSource, /"\/tradies"/);
    assert.match(seoSource, /"\/markets"/);
    assert.match(seoSource, /"\/categories"/);
    assert.match(seoSource, /"\/readiness"/);
    assert.match(seoSource, /"\/how-it-works"/);
    assert.match(seoSource, /"\/safety"/);
    assert.match(seoSource, /"\/pathways"/);
    assert.match(seoSource, /"\/launch-status"/);
    for (const path of ["/login", "/register", "/secretary"]) {
      assert.match(seoSource, new RegExp(`"${path}"`));
      assert.doesNotMatch(
        seoSource.slice(seoSource.indexOf("PUBLIC_SITEMAP_PATHS"), seoSource.indexOf("EXCLUDED_SITEMAP_PATHS")),
        new RegExp(`"${path}"`),
      );
    }
  });

  it("keeps robots.txt focused on private areas and the public sitemap", () => {
    assert.match(
      robotsSource,
      /disallow: \["\/admin", "\/api\/", "\/dashboard", "\/tradie\/", "\/customer\/", "\/clients\/"\]/,
    );
    assert.match(robotsSource, /sitemap: "https:\/\/ubertradies.site\/sitemap.xml"/);
  });

  it("publishes homepage JSON-LD for the operator only", () => {
    assert.match(homeSource, /homepageJsonLd/);
    assert.equal(OPERATOR.legalName, "UBERTRADIES PTY LTD");
    assert.equal(OPERATOR.abn, "72 702 459 256");
    assert.equal(OPERATOR.acn, "702 459 256");
    assert.equal(OPERATOR.contactEmail, "ubertradies@gmail.com");
    assert.doesNotMatch(seoSource, /structural1964@gmail.com/);
    assert.doesNotMatch(seoSource, /81 849 194 804/);
    assert.doesNotMatch(seoSource, /Structural Landscaping/);
    assert.doesNotMatch(seoSource, /Swimming Pool Builders/);
    assert.doesNotMatch(homeSource, /structural1964@gmail.com/);
  });
});
