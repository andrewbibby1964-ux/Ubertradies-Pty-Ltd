import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import robots from "../app/robots.ts";
import { OPERATOR } from "./entity.ts";
import { homepageJsonLd, organizationJsonLd, webApplicationJsonLd, websiteJsonLd } from "./seo.ts";

const llms = readFileSync(new URL("../../public/llms.txt", import.meta.url), "utf8");
const robotsSource = readFileSync(new URL("../app/robots.ts", import.meta.url), "utf8");
const homeSource = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const nextConfigSource = readFileSync(new URL("../../next.config.ts", import.meta.url), "utf8");
const seoSource = readFileSync(new URL("./seo.ts", import.meta.url), "utf8");

const FORBIDDEN_ENTITIES = [
  "ubertradies@gmail.com",
  "ubertradies.org@gmail.com",
  "structural1964@gmail.com",
  "dennis603@bot.cue.im",
  "81 849 194 804",
  "59 633 765 992",
  "633 765 992",
  "350632C",
  "Structural Landscaping",
];

const TRADIE_PRICING_LEAKS = [
  /A\$\s*\d/i,
  /\$\s*\d/,
  /pay[- ]per[- ]lead/i,
  /credit pack/i,
  /lead pack/i,
  /Annual Unlimited/i,
  /Lite A\$/i,
  /Starter A\$/i,
  /Advanced A\$/i,
  /Premium A\$/i,
  /Platinum A\$/i,
  /55 lead credits/i,
  /Pay-Per-Lead Category Guide/i,
  /\/pricing\b/,
  /\/credits\b/,
  /\/payments\b/,
  /\/benchmarks\b/,
  /\/advertise\b/,
];

describe("AI search and crawler signals", () => {
  it("publishes a live-marketplace llms.txt overview without tradie pricing", () => {
    assert.match(llms, /Official live website|canonical live trading platform/i);
    assert.match(llms, /https:\/\/ubertradies\.site/);
    assert.match(llms, /supersedes any earlier prototype or preview URLs/);
    assert.match(llms, /UBERTRADIES PTY LTD/);
    assert.match(llms, /ABN: 72 702 459 256/);
    assert.match(llms, /ACN: 702 459 256/);
    assert.match(llms, /Central Coast \/ Sydney \/ Newcastle, NSW, Australia/);
    assert.match(llms, /locally and internationally/);
    assert.match(llms, /Live, operational marketplace/);
    assert.match(llms, /not an information-only preview/);
    assert.match(llms, /Register an account/);
    assert.match(llms, /Post real jobs/);
    assert.match(llms, /Receive and compare quotes/);
    assert.match(llms, /qualified, licensed, and insured tradies/);
    assert.match(llms, /medical\/NDIS-equivalent providers/);
    assert.match(llms, /8-step Readiness Checklist/);
    assert.match(llms, /24-language Voice Guide/);
    assert.match(llms, /Verify credentials/);
    assert.match(llms, /Email\/SMS notifications/);
    assert.match(llms, /Stripe multi-currency checkout/);
    assert.match(llms, /any currency Stripe supports/);
    assert.match(llms, /installable Progressive Web App \(PWA\) on iPhone and Android/);
    assert.match(llms, /10% of all proceeds from Uber Tradies go to UPON/);
    assert.match(llms, /United People of Nations/);
    assert.match(llms, /completely unaffiliated with the United Nations in any way, shape, or form/);
    assert.match(llms, /Administration: \+61 420 112 731/);
    for (const email of Object.values(OPERATOR.emails)) {
      assert.match(llms, new RegExp(email.replace(".", "\\.")));
    }
    for (const path of [
      "/",
      "/faq",
      "/readiness",
      "/recommendations",
      "/privacy",
      "/terms",
      "/sitemap.xml",
      "/find-a-tradie",
      "/find-a-contractor",
      "/find-work",
      "/post-a-job",
      "/register-your-business",
      "/professional-services",
      "/training-and-skills",
      "/international-marketplace",
    ]) {
      const url = path === "/" ? "https://ubertradies.site/" : `https://ubertradies.site${path}`;
      assert.match(llms, new RegExp(url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    }
    for (const leak of TRADIE_PRICING_LEAKS) {
      assert.doesNotMatch(llms, leak);
    }
    for (const needle of FORBIDDEN_ENTITIES) {
      assert.equal(llms.includes(needle), false, needle);
    }
    assert.doesNotMatch(llms, /gmail\.com/);
    assert.match(nextConfigSource, /text\/plain; charset=utf-8/);
  });

  it("allows AI and search crawlers onto public pages including llms.txt", () => {
    const document = robots();
    const rules = Array.isArray(document.rules) ? document.rules : [document.rules];
    const agents = rules.map((rule) => rule.userAgent);
    for (const agent of [
      "*",
      "OAI-SearchBot",
      "ChatGPT-User",
      "GPTBot",
      "PerplexityBot",
      "Bingbot",
      "Googlebot",
      "Applebot",
      "Applebot-Extended",
    ]) {
      assert.equal(agents.includes(agent), true, agent);
    }
    for (const rule of rules) {
      const allow = Array.isArray(rule.allow) ? rule.allow : [rule.allow];
      const disallow = Array.isArray(rule.disallow) ? rule.disallow : [rule.disallow];
      assert.equal(allow.includes("/"), true);
      assert.equal(allow.includes("/llms.txt"), true);
      assert.equal(allow.includes("/_next/"), true);
      assert.equal(disallow.includes("/"), false);
      for (const path of [
        "/api/",
        "/dashboard",
        "/admin",
        "/pricing",
        "/credits",
        "/payments",
        "/benchmarks",
        "/advertise",
      ]) {
        assert.equal(disallow.includes(path), true, `${String(rule.userAgent)} ${path}`);
      }
    }
    assert.equal(document.sitemap, "https://ubertradies.site/sitemap.xml");
    assert.match(robotsSource, /OAI-SearchBot/);
    assert.match(robotsSource, /\/llms\.txt/);
  });

  it("upgrades Organization, WebSite, and WebApplication JSON-LD without duplicate types", () => {
    const home = homepageJsonLd();
    const types = home["@graph"].map((node) => node["@type"]);
    assert.equal(types.filter((type) => type === "Organization").length, 1);
    assert.equal(types.filter((type) => type === "WebSite").length, 1);
    assert.equal(types.filter((type) => type === "WebApplication").length, 1);

    const organization = organizationJsonLd();
    assert.equal(organization.name, "UBERTRADIES PTY LTD");
    assert.equal(organization.legalName, "UBERTRADIES PTY LTD");
    assert.equal(organization.url, "https://ubertradies.site");
    assert.equal(organization.taxID, "72 702 459 256");
    assert.deepEqual(organization.areaServed, ["Worldwide", "Australia"]);
    assert.equal(
      organization.identifier.some((item) => item.name === "ABN" && item.value === "72 702 459 256"),
      true,
    );
    assert.equal(
      organization.identifier.some((item) => item.name === "ACN" && item.value === "702 459 256"),
      true,
    );
    assert.equal(
      organization.contactPoint.some(
        (item) => item.contactType === "administration" && item.telephone === "+61 420 112 731",
      ),
      true,
    );
    for (const email of Object.values(OPERATOR.emails)) {
      assert.equal(
        organization.contactPoint.some((item) => item.email === email),
        true,
        email,
      );
    }

    const website = websiteJsonLd();
    assert.equal(website["@type"], "WebSite");
    assert.equal(website.name, "Uber Tradies");
    assert.equal(website.url, "https://ubertradies.site");

    const app = webApplicationJsonLd();
    assert.equal(app.name, "Uber Tradies");
    assert.equal(app.url, "https://ubertradies.site");
    assert.equal(app.applicationCategory, "BusinessApplication");
    assert.equal(app.operatingSystem, "Web, iOS, Android");
    assert.match(app.description, /Get the right work done by qualified, licensed, and insured tradies and professionals, at the right time/);
    assert.match(app.description, /post jobs and compare quotes/);
    assert.match(app.description, /providers register and verify credentials/);
    assert.match(app.description, /24 languages/);
    assert.match(app.description, /installable Progressive Web App/);

    const encoded = JSON.stringify(home);
    assert.match(encoded, /UBERTRADIES PTY LTD/);
    assert.match(encoded, /72 702 459 256/);
    assert.match(encoded, /702 459 256/);
    assert.match(encoded, /\+61 420 112 731/);
    assert.match(encoded, /WebApplication/);
    for (const leak of TRADIE_PRICING_LEAKS) {
      assert.doesNotMatch(encoded, leak);
    }
    for (const needle of FORBIDDEN_ENTITIES) {
      assert.equal(encoded.includes(needle), false, needle);
    }
    assert.match(homeSource, /homepageJsonLd/);
    assert.match(seoSource, /webApplicationJsonLd/);
    assert.doesNotMatch(seoSource, /gmail\.com/);
  });

  it("keeps the public homepage free of tradie pricing, job lists, demo listings, and zero counters", () => {
    assert.doesNotMatch(homeSource, /Your Jobs|yourJobs|OpenJobsBoard/);
    assert.doesNotMatch(homeSource, /0 verified live/);
    assert.doesNotMatch(homeSource, /<PricingChoice/);
    assert.doesNotMatch(homeSource, /DEMO_JOBS|SEEDED_DEMO_JOBS|listDemoTradies/);
    assert.doesNotMatch(homeSource, /liveActivityTitle|verifiedLiveNote|foundingCountsNote/);
    assert.match(homeSource, /tradieViewer \? <TradieHomePricing \/> : null/);
  });
});
