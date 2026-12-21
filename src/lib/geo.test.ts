import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isActiveRegion, isLiveCountry, isValidJobLocation, currencyForRegion } from "./constants.ts";
import { COUNTRIES, currencyForCountry, normalizeCountry, timezoneForCountry } from "./geo.ts";
import { LOCALES, normalizeLocale } from "./i18n/locales.ts";
import { getDictionary } from "./i18n/dictionaries.ts";

describe("Australia pilot geography", () => {
  it("keeps the global country catalogue but accepts only pilot work locations", () => {
    assert.ok(COUNTRIES.length >= 190);
    assert.equal(normalizeCountry("Kenya"), "Kenya");
    assert.equal(normalizeCountry("UK"), "United Kingdom");
    assert.equal(isLiveCountry("Brazil"), false);
    assert.equal(isLiveCountry("Australia"), true);
    assert.equal(isLiveCountry("Remote"), false);
    assert.equal(isValidJobLocation("Nairobi", "Kenya"), false);
    assert.equal(isValidJobLocation("Remote", "Remote"), false);
    assert.equal(isActiveRegion("Cross-Border"), false);
    assert.equal(isValidJobLocation("Sydney", "Australia"), true);
    assert.equal(isValidJobLocation("Newcastle", "Australia"), true);
    assert.equal(isValidJobLocation("Central Coast", "Australia"), true);
    assert.equal(currencyForCountry("Japan"), "JPY");
    assert.equal(currencyForRegion("Nairobi", "Kenya"), "KES");
    assert.equal(timezoneForCountry("India"), "Asia/Kolkata");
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
