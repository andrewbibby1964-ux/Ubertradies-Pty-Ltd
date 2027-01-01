import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { liveActivityHasItems, suburbLevelLocation } from "./live-activity.ts";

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
    assert.match(search, /homeRegisterBusiness/);
    assert.match(search, /homePostJobsFree/);
    assert.match(search, /homeSearchSuburbPlaceholder/);
  });
});
