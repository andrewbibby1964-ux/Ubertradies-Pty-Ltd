import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { liveActivityHasItems, publicReviewComment, suburbLevelLocation } from "./live-activity.ts";
import { NOT_A_TEST_PROFILE } from "./queries.ts";

const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const hero = readFileSync(new URL("../components/HomeHeroCopy.tsx", import.meta.url), "utf8");
const search = readFileSync(new URL("../components/HomeQuickSearch.tsx", import.meta.url), "utf8");
const activity = readFileSync(new URL("../components/HomeLiveActivity.tsx", import.meta.url), "utf8");
const source = readFileSync(new URL("./live-activity.ts", import.meta.url), "utf8");

describe("Homepage live activity and first screen", () => {
  it("keeps public job locations at region level and off customer suburbs", () => {
    assert.equal(suburbLevelLocation("Terrigal", "Central Coast"), "Central Coast");
    assert.equal(suburbLevelLocation("12 Smith Street", "Sydney"), "Sydney");
    assert.equal(suburbLevelLocation("Call 0412 345 678", "Sydney"), "Sydney");
    assert.equal(suburbLevelLocation("", "Sydney"), "Sydney");
    assert.doesNotMatch(source, /j\.suburb/);
    assert.doesNotMatch(source, /j\.title/);
    assert.doesNotMatch(activity, /item\.title/);
  });

  it("leaves internal check profiles out of businesses and reviews", () => {
    assert.equal(source.match(/\$\{NOT_A_TEST_PROFILE\}/g)?.length, 3);
    assert.match(NOT_A_TEST_PROFILE, /launch check/);
  });

  it("leaves out reviews of providers owned by demo accounts", () => {
    const reviewQueries = source.slice(source.indexOf("from reviews r"), source.indexOf("live_reviews"));
    assert.equal(reviewQueries.match(/join users u on u\.id = p\.user_id/g)?.length, 2);
    assert.equal(reviewQueries.match(/\$\{LIVE_USER\}/g)?.length, 2);
  });

  it("shows only regions from our own list, never typed-in text", () => {
    for (const typed of ["12 Smith Street", "Sydney 0412 345 678", "Unit 3, Sydney", "", null]) {
      assert.equal(suburbLevelLocation(null, typed), "");
    }
    assert.doesNotMatch(source, /publicText\(row\.region/);
  });

  it("strips contact details before shortening comments", () => {
    const max = 180;
    for (const contact of ["andrew@example.com", "0412 345 678"]) {
      for (let cut = 1; cut < contact.length; cut += 1) {
        const lead = "word ".repeat(40).slice(0, max - cut - 1);
        const out = publicReviewComment(`${lead} ${contact} thanks`);
        assert.ok(out.length <= max);
        assert.doesNotMatch(out, /andrew|@|\d/, `cut at ${cut}: ${out.slice(-30)}`);
      }
    }
  });

  it("hides the activity section when every list is empty", () => {
    assert.equal(
      liveActivityHasItems({ businesses: [], openJobs: [], completedJobs: [], reviews: [] }),
      false,
    );
    assert.equal(
      liveActivityHasItems({
        businesses: [{ id: "1", businessName: "Harbour Spark", region: "Sydney" }],
        openJobs: [],
        completedJobs: [],
        reviews: [],
      }),
      true,
    );
    assert.match(activity, /liveActivityHasItems/);
    assert.match(activity, /return null/);
  });

  it("loads only live records and never selects customer contact fields", () => {
    assert.match(source, /p.is_sample = false/);
    assert.match(source, /j.is_sample = false/);
    assert.match(source, /@ubertradies.example/);
    assert.doesNotMatch(source, /customer_email|customer_phone|u\.email as|u\.phone/);
    assert.match(source, /suburbLevelLocation/);
    assert.match(home, /HomeLiveActivity/);
    assert.match(home, /HomeCheckProvider/);
    assert.match(home, /HomeEmptyListings/);
    assert.doesNotMatch(home, /FoundingTradiesEmpty/);
  });

  it("puts the direct search box on the first screen", () => {
    assert.match(hero, /homeBrandName/);
    assert.match(hero, /easyHeroTitle/);
    assert.match(hero, /homeDirectSubline/);
    assert.match(hero, /HomeQuickSearch/);
    assert.match(search, /homeWhatDoYouNeed/);
    assert.match(search, /homeFindATradie/);
    assert.match(search, /showTradieEntry \? "openJobs" : "homeRegisterBusiness"/);
    assert.match(search, /homePostJobsFree/);
    assert.match(search, /homeSearchSuburbPlaceholder/);
  });
});
