import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { describe, it } from "node:test";
import { OPERATOR } from "./entity.ts";
import {
  OG_ALTERNATE_LOCALES,
  PUBLIC_SITEMAP_PATHS,
  breadcrumbJsonLd,
  contactPageJsonLd,
  homepageJsonLd,
  howItWorksFaqJsonLd,
} from "./seo.ts";

const manifestSource = readFileSync(new URL("../app/manifest.ts", import.meta.url), "utf8");
const nextConfigSource = readFileSync(new URL("../../next.config.ts", import.meta.url), "utf8");
const middlewareSource = readFileSync(new URL("../middleware.ts", import.meta.url), "utf8");
const layoutSource = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const contactSource = readFileSync(new URL("../app/contact/page.tsx", import.meta.url), "utf8");
const howSource = readFileSync(new URL("../app/how-it-works/page.tsx", import.meta.url), "utf8");
const notFoundSource = readFileSync(new URL("../app/not-found.tsx", import.meta.url), "utf8");
const errorSource = readFileSync(new URL("../app/error.tsx", import.meta.url), "utf8");
const llms = readFileSync(new URL("../../public/llms.txt", import.meta.url), "utf8");
const securityTxt = readFileSync(new URL("../../public/.well-known/security.txt", import.meta.url), "utf8");

describe("Worldwide best-practice surfaces", () => {
  it("lists every public sitemap route the marketplace actually serves", () => {
    for (const path of [
      "/",
      "/tradies",
      "/jobs/new",
      "/register",
      "/find-a-tradie",
      "/find-a-contractor",
      "/find-work",
      "/post-a-job",
      "/register-your-business",
      "/professional-services",
      "/training-and-skills",
      "/international-marketplace",
      "/contact",
      "/recommendations",
      "/privacy",
      "/terms",
      "/how-it-works",
      "/faq",
      "/upon",
      "/what-is-ubertradies",
    ]) {
      assert.equal(PUBLIC_SITEMAP_PATHS.includes(path as (typeof PUBLIC_SITEMAP_PATHS)[number]), true, path);
    }
    for (const path of ["/payments", "/benchmarks", "/advertise"]) {
      assert.equal(PUBLIC_SITEMAP_PATHS.includes(path as (typeof PUBLIC_SITEMAP_PATHS)[number]), false, path);
    }
  });

  it("publishes verified Organization, SearchAction, ContactPage, FAQ, and breadcrumb JSON-LD", () => {
    const home = homepageJsonLd();
    const encodedHome = JSON.stringify(home);
    assert.match(encodedHome, /UBERTRADIES PTY LTD/);
    assert.match(encodedHome, /72 702 459 256/);
    assert.match(encodedHome, /enquiries@ubertradies.org/);
    assert.match(encodedHome, /help@ubertradies.org/);
    assert.match(encodedHome, /support@ubertradies.org/);
    assert.match(encodedHome, /admin@ubertradies.org/);
    assert.match(encodedHome, /operations@ubertradies.org/);
    assert.match(encodedHome, /andybibby@ubertradies.org/);
    assert.match(encodedHome, /\+61 420 112 731/);
    assert.match(encodedHome, /Worldwide/);
    assert.match(encodedHome, /Australia/);
    assert.match(encodedHome, /SearchAction/);
    assert.match(encodedHome, /\/tradies\?q=\{search_term_string\}/);
    assert.match(encodedHome, /WebApplication/);
    assert.match(encodedHome, /BusinessApplication/);
    assert.match(encodedHome, /Web, iOS, Android/);
    assert.equal(OG_ALTERNATE_LOCALES.length, 23);

    const contact = JSON.stringify(contactPageJsonLd());
    assert.match(contact, /ContactPage/);
    assert.match(contactSource, /contactPageJsonLd/);

    const faq = howItWorksFaqJsonLd();
    const encodedFaq = JSON.stringify(faq);
    assert.match(encodedFaq, /FAQPage/);
    assert.match(encodedFaq, /Tell us what you need/);
    assert.match(encodedFaq, /Find a suitable provider/);
    assert.match(howSource, /howItWorksFaqJsonLd/);

    const crumbs = breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Contact", path: "/contact" },
    ]);
    assert.equal(crumbs.itemListElement[1]?.item, "https://ubertradies.site/contact");
    assert.doesNotMatch(encodedHome, /gmail\.com/);
    assert.equal(OPERATOR.legalName, "UBERTRADIES PTY LTD");
  });

  it("ships installable PNG icons, manifest shortcuts, and apple touch metadata", () => {
    for (const file of [
      "../../public/icon-192.png",
      "../../public/icon-512.png",
      "../../public/icon-512-maskable.png",
      "../../public/apple-touch-icon.png",
    ]) {
      const path = new URL(file, import.meta.url);
      assert.equal(existsSync(path), true, file);
      assert.equal(statSync(path).size > 500, true, file);
    }
    assert.match(manifestSource, /id: "\/"/);
    assert.match(manifestSource, /icon-192\.png/);
    assert.match(manifestSource, /icon-512-maskable\.png/);
    assert.match(manifestSource, /purpose: "maskable"/);
    assert.match(manifestSource, /categories: \["business", "lifestyle", "productivity"\]/);
    assert.match(manifestSource, /url: "\/tradies"/);
    assert.match(manifestSource, /url: "\/jobs\/new"/);
    assert.match(manifestSource, /url: "\/tradie\/profile#job-alerts"/);
    assert.match(manifestSource, /url: "\/contact"/);
    assert.match(layoutSource, /themeColor: "#1b5e45"/);
    assert.match(layoutSource, /apple-touch-icon\.png/);
    assert.match(layoutSource, /appleWebApp: \{ capable: true, title: SITE_NAME, statusBarStyle: "default" \}/);
    assert.match(manifestSource, /start_url: "\/"/);
    assert.match(manifestSource, /display: "standalone"/);
    assert.match(manifestSource, /name: "Ubertradies"/);
    assert.match(manifestSource, /short_name: "Ubertradies"/);
  });

  it("publishes RFC 9116 security.txt and llms.txt with official contacts only", () => {
    assert.match(securityTxt, /Contact: mailto:support@ubertradies.org/);
    assert.match(securityTxt, /Contact: mailto:admin@ubertradies.org/);
    assert.match(securityTxt, /Canonical: https:\/\/ubertradies.site\/.well-known\/security.txt/);
    assert.match(securityTxt, /Preferred-Languages: en/);
    assert.match(securityTxt, /Expires: 2027-12-24T00:00:00.000Z/);
    assert.match(llms, /UBERTRADIES PTY LTD/);
    assert.match(llms, /Live, operational marketplace/);
    assert.match(llms, /24 languages/);
    assert.match(llms, /any currency Stripe supports/);
    assert.match(llms, /https:\/\/ubertradies.site\/upon/);
    assert.match(llms, /enquiries@ubertradies.org/);
    assert.match(llms, /Administration: \+61 420 112 731/);
    assert.doesNotMatch(llms, /A\$\s*\d/);
    assert.doesNotMatch(llms, /pay-per-lead/i);
    assert.doesNotMatch(llms, /gmail\.com/);
    assert.doesNotMatch(llms, /dennis603@bot\.cue\.im/);
    assert.doesNotMatch(securityTxt, /gmail\.com/);
  });

  it("keeps Voice Guide microphone access and adds complementary security headers", () => {
    const policy = "camera=(), microphone=(self), geolocation=(), payment=(self)";
    assert.match(nextConfigSource, new RegExp(policy.replace(/[()]/g, "\\$&")));
    assert.match(middlewareSource, new RegExp(policy.replace(/[()]/g, "\\$&")));
    assert.match(nextConfigSource, /Cross-Origin-Opener-Policy/);
    assert.match(nextConfigSource, /same-origin-allow-popups/);
    assert.match(nextConfigSource, /X-DNS-Prefetch-Control/);
    assert.match(middlewareSource, /X-DNS-Prefetch-Control", "on"/);
    assert.match(nextConfigSource, /https:\/\/js.stripe.com/);
    assert.match(nextConfigSource, /https:\/\/checkout.stripe.com/);
    assert.match(layoutSource, /GoogleTagManager/);
    assert.match(layoutSource, /<Analytics \/>/);
    assert.match(layoutSource, /<SpeedInsights \/>/);
    for (const source of [nextConfigSource, middlewareSource]) {
      assert.match(source, /https:\/\/www\.googletagmanager\.com/);
      assert.match(source, /https:\/\/www\.google-analytics\.com/);
      assert.match(source, /https:\/\/\*\.google-analytics\.com/);
      assert.match(source, /https:\/\/\*\.analytics\.google\.com/);
    }
  });

  it("gives the recommendations page a top-level heading and a credits alias", () => {
    const recommendations = readFileSync(new URL("../components/RecommendationsBoard.tsx", import.meta.url), "utf8");
    const creditsPage = readFileSync(new URL("../app/credits/page.tsx", import.meta.url), "utf8");
    assert.match(recommendations, /<h1 id="recommendations-heading"/);
    assert.match(creditsPage, /canonical: "\/payments"/);
  });

  it("gives not-found and error pages recovery links", () => {
    for (const source of [notFoundSource, errorSource]) {
      assert.match(source, /href="\/"/);
      assert.match(source, /href="\/tradies"/);
      assert.match(source, /href="\/jobs\/new"/);
      assert.match(source, /href="\/contact"/);
    }
  });
});
