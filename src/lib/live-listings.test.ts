import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { LOCALES } from "./i18n/locales.ts";
import { en, getDictionary } from "./i18n/dictionaries.ts";
import { isPublicOpenJob } from "./public-jobs.ts";

const queries = readFileSync(new URL("./queries.ts", import.meta.url), "utf8");
const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const tradies = readFileSync(new URL("../app/tradies/page.tsx", import.meta.url), "utf8");
const tradieProfile = readFileSync(new URL("../app/tradies/[id]/page.tsx", import.meta.url), "utf8");
const jobsBoard = readFileSync(new URL("../components/OpenJobsBoard.tsx", import.meta.url), "utf8");
const health = readFileSync(new URL("../app/api/health/route.ts", import.meta.url), "utf8");
const sitemap = readFileSync(new URL("./sitemap-entries.ts", import.meta.url), "utf8");
const openJobsApi = readFileSync(new URL("../app/api/jobs/open/route.ts", import.meta.url), "utf8");
const tradiesApi = readFileSync(new URL("../app/api/tradies/route.ts", import.meta.url), "utf8");
const hideSeed = readFileSync(new URL("../../migrations/046_hide_seeded_listings.sql", import.meta.url), "utf8");
const founding = readFileSync(new URL("../components/FoundingEmptyState.tsx", import.meta.url), "utf8");

describe("Live-only public listings", () => {
  it("excludes seeded, demo, and example accounts from public tradie and job queries", () => {
    assert.match(queries, /p\.is_sample = false/);
    assert.match(queries, /live_user\.is_demo = false/);
    assert.match(queries, /%@ubertradies\.example/);
    assert.match(queries, /j\.is_sample = false/);
    assert.match(queries, /u\.is_demo = false/);
    assert.match(queries, /export async function listTradies/);
    assert.match(queries, /clauses\.push\(PUBLIC_LIVE_TRADIE\)/);
    assert.match(queries, /export async function listDemoTradies/);
    assert.match(queries, /export async function listDemoSampleJobs/);
  });

  it("keeps sample jobs off the public open-job board", () => {
    assert.equal(isPublicOpenJob({ status: "Open", is_sample: true }), false);
    assert.equal(isPublicOpenJob({ status: "Open", is_sample: false }), true);
    assert.match(openJobsApi, /listOpenJobs/);
    assert.match(tradiesApi, /listTradies/);
  });

  it("hides previously seeded listings in the database migration", () => {
    assert.match(hideSeed, /is_sample = true/);
    assert.match(hideSeed, /listing_status = 'hidden'/);
    assert.match(hideSeed, /%@ubertradies\.example/);
  });

  it("does not render Sample / Demo counters or badges on public listing pages", () => {
    assert.doesNotMatch(home, /counts\.sample/);
    assert.doesNotMatch(home, /sampleDemoTitle/);
    assert.doesNotMatch(home, /liveActivityTitle/);
    assert.doesNotMatch(home, /verifiedLiveNote/);
    assert.doesNotMatch(tradies, /listingCountSample/);
    assert.doesNotMatch(tradies, /sampleDemoNote/);
    assert.doesNotMatch(tradieProfile, /SampleBadge/);
    assert.doesNotMatch(jobsBoard, /SampleBadge/);
    assert.doesNotMatch(jobsBoard, /sampleDemoNote/);
    assert.doesNotMatch(health, /sample:/);
    assert.match(health, /real registrations and posted jobs/);
  });

  it("builds the sitemap from live public tradie queries only", () => {
    assert.match(sitemap, /listTradies\(\{\}\)/);
    assert.doesNotMatch(sitemap, /includeHidden:\s*true/);
  });

  it("shows founding empty states with register and post-job calls to action", () => {
    assert.match(tradies, /FoundingTradiesEmpty/);
    assert.match(jobsBoard, /FoundingJobsEmptyClient/);
    assert.match(founding, /href="\/register"/);
    assert.match(founding, /href="\/categories"/);
    assert.match(founding, /href="\/benchmarks"/);
    assert.equal(en.foundingTradiesTitle, "Founding Tradies Now Open");
    assert.equal(en.foundingTradiesLead, "Be the first verified business in your trade and suburb");
    assert.equal(en.foundingJobsTitle, "No open jobs in this area yet");
    assert.equal(en.foundingJobsLead, "Need a licensed tradie or specialist? Post your job and get matched");
  });

  it("localizes founding empty-state copy in every language", () => {
    const keys = [
      "foundingTradiesTitle",
      "foundingTradiesLead",
      "foundingTradiesCta",
      "foundingJobsTitle",
      "foundingJobsLead",
      "foundingJobsCta",
    ] as const;
    assert.equal(LOCALES.length, 24);
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        assert.equal(typeof dictionary[key], "string");
        assert.ok(dictionary[key].length > 0, `${locale.code} missing ${key}`);
        if (locale.code !== "en") {
          assert.notEqual(dictionary[key], en[key], `${locale.code} still English for ${key}`);
        }
      }
    }
  });
});
