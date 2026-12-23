import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isActiveRegion, isLiveCountry, isValidJobLocation, currencyForRegion } from "./constants.ts";
import {
  COUNTRIES,
  cityFromTimeZone,
  coversJobLocation,
  countryFromTimeZone,
  currencyForCountry,
  locationFromTimeZone,
  normalizeCountry,
  timezoneForCountry,
} from "./geo.ts";
import { LOCALES, normalizeLocale } from "./i18n/locales.ts";
import { getDictionary } from "./i18n/dictionaries.ts";

describe("Worldwide geography", () => {
  it("lists ISO countries and special cross-border locations", () => {
    assert.ok(COUNTRIES.length >= 190);
    assert.equal(normalizeCountry("Kenya"), "Kenya");
    assert.equal(normalizeCountry("UK"), "United Kingdom");
    assert.equal(isLiveCountry("Brazil"), true);
    assert.equal(isLiveCountry("Remote"), true);
    assert.equal(isValidJobLocation("Nairobi", "Kenya"), true);
    assert.equal(isValidJobLocation("Remote", "Remote"), true);
    assert.equal(isActiveRegion("Cross-Border"), true);
    assert.equal(currencyForCountry("Japan"), "JPY");
    assert.equal(currencyForRegion("Nairobi", "Kenya"), "KES");
    assert.equal(timezoneForCountry("India"), "Asia/Kolkata");
    assert.equal(countryFromTimeZone("Africa/Nairobi"), "Kenya");
    assert.equal(countryFromTimeZone("America/Sao_Paulo"), "Brazil");
    assert.equal(countryFromTimeZone("America/Los_Angeles"), "United States");
    assert.equal(countryFromTimeZone("Australia/Melbourne"), "Australia");
    assert.equal(cityFromTimeZone("Africa/Nairobi"), "Nairobi");
    assert.deepEqual(locationFromTimeZone("Europe/Berlin"), {
      country: "Germany",
      city: "Berlin",
      timezone: "Europe/Berlin",
    });
  });

  it("matches jobs to service areas in Australia and every other country", () => {
    const sydneyBuilder = { country: "Australia", regions: ["Sydney"], serviceCountries: ["Australia"] };
    const londonLawyer = { country: "United Kingdom", regions: ["London"], serviceCountries: ["United Kingdom"] };
    const worldwideTrainer = { country: "Worldwide", regions: ["Worldwide"], serviceCountries: ["Worldwide"] };

    assert.equal(coversJobLocation(sydneyBuilder, { region: "Sydney", country: "Australia" }), true);
    assert.equal(coversJobLocation(sydneyBuilder, { region: "Melbourne", country: "Australia" }), true);
    assert.equal(coversJobLocation(sydneyBuilder, { region: "London", country: "United Kingdom" }), false);
    assert.equal(coversJobLocation(londonLawyer, { region: "London", country: "United Kingdom" }), true);
    assert.equal(coversJobLocation(londonLawyer, { region: "Sydney", country: "Australia" }), false);
    assert.equal(coversJobLocation(worldwideTrainer, { region: "Nairobi", country: "Kenya" }), true);
    assert.equal(coversJobLocation(worldwideTrainer, { region: "Sydney", country: "Australia" }), true);
  });
});

describe("Multilingual dictionaries", () => {
  it("supports the launch languages and RTL locales", () => {
    assert.equal(LOCALES.length, 24);
    assert.equal(normalizeLocale("zh-CN"), "zh-Hans");
    assert.equal(normalizeLocale("he"), "he");
    assert.equal(LOCALES.find((locale) => locale.code === "ar")?.dir, "rtl");
    assert.equal(LOCALES.find((locale) => locale.code === "ur")?.dir, "rtl");
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      assert.ok(dictionary.heroTitle.length > 10);
      assert.ok(dictionary.navFindProviders.length > 1);
      assert.ok(dictionary.licensingNotice.length > 10);
    }
  });
});
