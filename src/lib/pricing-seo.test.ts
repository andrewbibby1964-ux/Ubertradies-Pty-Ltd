import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { COUNTRY_GUIDES } from "./country-guides.ts";
import { LOCAL_LANDINGS, localLanding, localLandingPathFor } from "./local-landings.ts";
import { CREDIT_PACKS, YEARLY_LEAD_PACKS, ADVERTISING_PLAN } from "./credits.ts";
import {
  PAY_PER_LEAD_COMPARISON_BASIS,
  PAY_PER_LEAD_VS_BIG_LEAD_SITES,
} from "./lead-cost-comparison.ts";
import { MONTHLY_PLANS } from "./subscription-plans.ts";
import { tradieIdFromParam, tradiePublicPath } from "./tradie-urls.ts";

const pricing = readFileSync(new URL("../app/pricing/page.tsx", import.meta.url), "utf8");
const header = readFileSync(new URL("../components/SiteHeader.tsx", import.meta.url), "utf8");
const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const admin = readFileSync(new URL("../app/admin/page.tsx", import.meta.url), "utf8");
const profile = readFileSync(new URL("../app/tradies/[id]/page.tsx", import.meta.url), "utf8");
const landing = readFileSync(new URL("../app/trades/[slug]/[place]/page.tsx", import.meta.url), "utf8");
const sitemap = readFileSync(new URL("./sitemap-entries.ts", import.meta.url), "utf8");
const smoke = readFileSync(new URL("../../scripts/smoke-mobile.mjs", import.meta.url), "utf8");
const markets = readFileSync(new URL("../app/markets/page.tsx", import.meta.url), "utf8");
const queries = readFileSync(new URL("./queries.ts", import.meta.url), "utf8");
const accept = readFileSync(new URL("../app/api/jobs/[id]/accept/route.ts", import.meta.url), "utf8");
const payments = readFileSync(new URL("./payments.ts", import.meta.url), "utf8");
const acceptedAtMigration = readFileSync(new URL("../../migrations/057_quote_accepted_at.sql", import.meta.url), "utf8");

describe("Public pricing, SEO, international, admin metrics, and smoke coverage", () => {
  it("publishes real coded prices without changing pack amounts", () => {
    assert.match(pricing, /What is free/);
    assert.match(pricing, /Do credits expire/);
    assert.match(pricing, /Trade businesses can register for free/);
    assert.doesNotMatch(pricing, /owner decision|site copy|coded checkout|live code|does not change/i);
    assert.match(header, /\/pricing/);
    assert.match(home, /\/pricing/);
    assert.equal(YEARLY_LEAD_PACKS[0].amountExGst, 30);
    assert.equal(ADVERTISING_PLAN.amountExGst, 1200);
    assert.equal(MONTHLY_PLANS[0].amountExGst, 49);
    assert.doesNotMatch(pricing, /MONTHLY_PLANS/);
    assert.doesNotMatch(pricing, />Monthly plans</);
    assert.match(pricing, /closed to new purchases/);
    assert.equal(CREDIT_PACKS.find((pack) => pack.id === "lead")?.amount, 10);
    assert.equal(CREDIT_PACKS.find((pack) => pack.id === "lead")?.credits, 2);
    assert.match(pricing, /LeadCostComparisonNote/);
    assert.equal(
      PAY_PER_LEAD_VS_BIG_LEAD_SITES,
      "A$10 per lead (2 credits), no monthly membership. Cheaper than the big lead sites, which typically charge A$30–A$80 per shared lead plus monthly fees.",
    );
    assert.match(PAY_PER_LEAD_COMPARISON_BASIS, /A\$139–A\$649\/month/);
    assert.match(PAY_PER_LEAD_COMPARISON_BASIS, /A\$30–A\$80 per shared connection/);
    assert.match(PAY_PER_LEAD_COMPARISON_BASIS, /shared with up to 3 businesses/);
    assert.doesNotMatch(PAY_PER_LEAD_VS_BIG_LEAD_SITES, /hipages/i);
    assert.doesNotMatch(PAY_PER_LEAD_COMPARISON_BASIS, /hipages/i);
    assert.doesNotMatch(pricing, /hipages/i);
  });

  it("adds the requested local pages and keeps empty pages out of the index and sitemap", () => {
    assert.equal(localLanding("plumber", "central-coast")?.title.includes("Central Coast"), true);
    assert.equal(localLanding("electrician", "sydney")?.title.includes("Sydney"), true);
    assert.equal(localLanding("builder", "brisbane")?.title.includes("Brisbane"), true);
    assert.equal(localLanding("landscaper", "newcastle")?.title.includes("Newcastle"), true);
    assert.equal(localLandingPathFor(localLanding("pool-builder", "nsw")!), "/trades/pool-builder/nsw");
    assert.equal(localLandingPathFor(localLanding("commercial", "melbourne")!), "/trades/commercial/melbourne");
    assert.equal(LOCAL_LANDINGS.length, 22);
    assert.match(landing, /index, tradies.length > 0|localLandingMetadata\(landing, tradies.length > 0\)/);
    assert.match(sitemap, /tradies.length === 0/);
    assert.match(profile, /LocalBusiness/);
    assert.equal(
      tradieIdFromParam("harbour-spark-11111111-1111-4111-8111-111111111111"),
      "11111111-1111-4111-8111-111111111111",
    );
    assert.match(tradiePublicPath("11111111-1111-4111-8111-111111111111", "Harbour Spark"), /harbour-spark-/);
  });

  it("makes country guides more prominent without inventing provider networks", () => {
    assert.equal(COUNTRY_GUIDES[0].slug, "australia");
    assert.match(COUNTRY_GUIDES.find((guide) => guide.slug === "united-kingdom")!.privacy, /does not claim/);
    assert.match(markets, /Choose a country/);
    assert.match(markets, /No established provider network/);
  });

  it("adds weekly admin metrics and a mobile smoke script", () => {
    assert.match(admin, /weeklyMarketplaceMetrics/);
    assert.match(admin, /New customer registrations/);
    assert.match(admin, /Successful connections/);
    assert.match(smoke, /viewport: \{ width: 390, height: 844 \}/);
    assert.match(smoke, /register/);
    assert.match(smoke, /jobs\/new/);
    assert.match(smoke, /quotes/);
    assert.match(smoke, /payments\/confirm/);
    assert.match(smoke, /waitForURL/);
    assert.match(smoke, /\/api\/auth\/me/);
    assert.match(queries, /j.booked_quote_id = q.id/);
    assert.match(queries, /q.accepted_at >= now\(\) - interval '7 days'/);
    assert.doesNotMatch(queries, /j.updated_at >= now\(\) - interval '7 days'/);
    assert.match(accept, /accepted_at = now\(\)/);
    assert.match(payments, /accepted_at = now\(\)/);
    assert.match(acceptedAtMigration, /add column if not exists accepted_at/);
    assert.match(smoke, /jobs\\\/\[0-9a-f-\]\{36\}/);
  });
});

describe("Visitor-facing copy", () => {
  it("keeps internal notes off the pricing page", () => {
    assert.doesNotMatch(pricing, /owner\s+decision|live code|coded checkout|current site copy|This page does not/i);
  });

  it("shows other regions on the homepage only when they have listings", () => {
    assert.equal(home.match(/<HomeEmptyListings \/>/g)?.length, 1);
    assert.match(home, /<HomeLaunchAreas>/);
  });

  it("does not park hidden fields off screen, which lets right-to-left pages scroll into blank space", () => {
    const board = readFileSync(new URL("../components/RecommendationsBoard.tsx", import.meta.url), "utf8");
    assert.match(board, /name="companyWebsite"/);
    assert.doesNotMatch(board, /-\d{4,}px/);
  });
});
