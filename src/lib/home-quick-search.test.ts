import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { LOCALES } from "./i18n/locales.ts";
import { en, getDictionary } from "./i18n/dictionaries.ts";
import { homeQuickSearchTarget, resolveQuickSearchLocation } from "./home-quick-search.ts";

const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const search = readFileSync(new URL("../components/HomeQuickSearch.tsx", import.meta.url), "utf8");
const hero = readFileSync(new URL("../components/HomeHeroCopy.tsx", import.meta.url), "utf8");
const tradies = readFileSync(new URL("../app/tradies/page.tsx", import.meta.url), "utf8");

describe("Homepage quick search", () => {
  it("maps trade names and suburbs onto the live /tradies directory", () => {
    assert.equal(homeQuickSearchTarget({ trade: "Plumber", location: "Parramatta" }).href, "/tradies?trade=plumbing&region=Sydney&suburb=Parramatta");
    assert.equal(homeQuickSearchTarget({ trade: "Electrician", location: "Sydney" }).href, "/tradies?trade=electrical&region=Sydney");
    assert.equal(homeQuickSearchTarget({ trade: "Builder", location: "2150" }).href, "/tradies?trade=building&country=Australia&region=Sydney&suburb=Parramatta");
    assert.equal(homeQuickSearchTarget({}).href, "/tradies");
    assert.equal(homeQuickSearchTarget({ trade: "custom kiln repair", location: "Byron Bay" }).href, "/tradies?suburb=Byron+Bay&q=custom+kiln+repair");
    assert.equal(homeQuickSearchTarget({ location: "Londres" }).href, "/tradies?region=London");
    assert.equal(homeQuickSearchTarget({ location: "NYC" }).href, "/tradies?region=New+York");
    assert.equal(homeQuickSearchTarget({ location: "悉尼" }).href, "/tradies?region=Sydney");
    assert.deepEqual(resolveQuickSearchLocation("2150"), { suburb: "Parramatta", region: "Sydney", country: "Australia" });
    assert.deepEqual(resolveQuickSearchLocation("Londres"), { suburb: "", region: "London", country: "" });
    assert.equal(homeQuickSearchTarget({ location: "Australia" }).href, "/tradies?country=Australia");
  });

  it("places the quick search and tradie callout on the homepage without changing the approved H1", () => {
    assert.match(home, /HomeHeroCopy/);
    assert.match(search, /homeFindATradie/);
    assert.match(search, /homeRegisterBusiness/);
    assert.doesNotMatch(search, /home-tradie-callout/);
    assert.match(search, /homeQuickSearchTarget/);
    assert.doesNotMatch(search, /free quotes/i);
    assert.doesNotMatch(home, /free quotes/i);
    assert.match(hero, /easyHeroTitle/);
    assert.match(hero, /HomeQuickSearch/);
    assert.equal(
      en.easyHeroTitle,
      "Find a Tradie. Get the Job Done.",
    );
    assert.equal(en.quickSearchSubmit, "Find a professional");
    assert.match(search, /homeFindATradie/);
    assert.match(hero, /homeDirectSubline/);
    assert.equal(en.registerAsATradie, "Register as a Tradie");
    assert.equal(en.areYouATradieBody, "Join Uber Tradies and connect with customers looking for your skills.");
    assert.match(tradies, /suburb/);
    assert.match(tradies, /resolveQuickSearchLocation/);
  });

  it("localizes quick-search labels, placeholders, and buttons in every language", () => {
    const keys = [
      "quickSearchTitle",
      "quickSearchLead",
      "quickSearchTradeLabel",
      "quickSearchTradePlaceholder",
      "quickSearchLocationLabel",
      "quickSearchLocationPlaceholder",
      "quickSearchSubmit",
      "areYouATradieTitle",
      "areYouATradieBody",
      "registerAsATradie",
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

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const jobPage = read("../app/jobs/new/page.tsx");
const homePage = read("../app/page.tsx");
const categoryCards = read("../components/HomeCategoryCards.tsx");
const quickSearchSource = read("../components/HomeQuickSearch.tsx");
const sitemapSource = read("./sitemap-entries.ts");
const directory = read("../app/tradies/page.tsx");

describe("customer journey", () => {
  it("shows the job form to guests even when the account check fails or stalls", () => {
    assert.match(jobPage, /AbortSignal\.timeout\(ACCOUNT_CHECK_TIMEOUT_MS\)/);
    assert.match(jobPage, /\.catch\(\(\) => \(\{ user: null \}\)\)\s*\.then\(\(data\)/);
  });

  it("sends tradies to registration and offers a free job post in the hero", () => {
    assert.match(categoryCards, /href: "\/register\?role=provider", title: "cardTradiesTitle"/);
    assert.match(quickSearchSource, /href="\/jobs\/new"/);
  });

  it("only calls a state live when a provider is listed and hides empty sections", () => {
    assert.match(homePage, /liveStates\.has\(state\.code\)/);
    for (const name of ["Interstate", "NewZealand", "Worldwide", "Trainers", "Ndis", "Wider"]) {
      assert.match(homePage, new RegExp(`featured${name}\\.length > 0 \\?`));
    }
  });

  it("keeps empty directory pages out of search engines", () => {
    assert.match(sitemapSource, /liveTrades\.has\(trade\.slug\)/);
    assert.match(sitemapSource, /liveCountries\.has\(country\)/);
    assert.match(sitemapSource, /liveRegions\.has\(region\)/);
    assert.match(directory, /index: filters\.q === "" && hasResults/);
  });
});
