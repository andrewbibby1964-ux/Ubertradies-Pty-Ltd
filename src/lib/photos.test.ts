import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { TRADES } from "./constants.ts";
import {
  HOME_SLIDE_EXTRA_LABEL_KEYS,
  HOME_SLIDE_GROUPS,
  HOME_SLIDE_LABEL_KEYS,
  HOME_SLIDES,
  missingCatalogTrades,
} from "./home-slideshow.ts";
import { HOME_FIND_HEADING, HOME_PHOTO_COPY, HOME_SLIDE_EXTRA_LABELS, HOME_SLIDE_LABELS } from "./i18n/home-photos.ts";
import { LOCALES } from "./i18n/locales.ts";
import { TRADE_LANDING_SLUGS } from "./specialties.ts";
import { detectPhotoType, publicWebsiteHref } from "./photos.ts";

describe("job photos", () => {
  it("accepts jpeg, png, and webp magic bytes", () => {
    assert.equal(detectPhotoType(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0])), "image/jpeg");
    assert.equal(
      detectPhotoType(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00])),
      "image/png",
    );
    assert.equal(
      detectPhotoType(Uint8Array.from([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50])),
      "image/webp",
    );
    assert.equal(detectPhotoType(Uint8Array.from([0x00, 0x01, 0x02])), null);
  });

  it("shows a registered website and hides N/A", () => {
    assert.equal(publicWebsiteHref("https://example.com"), "https://example.com");
    assert.equal(publicWebsiteHref("N/A"), null);
    assert.equal(publicWebsiteHref(""), null);
  });
});

describe("homepage rolling slideshow", () => {
  it("covers every catalog trade plus civil, government, and extra work types", () => {
    assert.deepEqual(missingCatalogTrades(), []);
    assert.equal(HOME_SLIDES.length >= TRADES.length, true);
    const ids = HOME_SLIDES.map((slide) => slide.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const extra of [
      "bricklaying",
      "tiling",
      "fencing",
      "concreting",
      "roadworks",
      "drainage",
      "bridges",
      "utilities",
      "council",
      "civic",
      "schools",
      "hospitals",
      "commercial",
      "maintenance",
      "certifiers",
      "designers",
      "gardener",
      "lawn-mowing",
    ]) {
      assert.equal(ids.includes(extra), true, extra);
    }
    for (const group of HOME_SLIDE_GROUPS) {
      assert.equal(HOME_SLIDES.some((slide) => slide.group === group), true, group);
    }
  });

  it("bundles a local photo for every slide and links to a real browse path", () => {
    const landing = new Set(TRADE_LANDING_SLUGS);
    const files = HOME_SLIDES.map((slide) => slide.file);
    assert.equal(new Set(files).size, files.length);
    for (const slide of HOME_SLIDES) {
      const file = new URL(`../../public/home-photos/${slide.file}.webp`, import.meta.url);
      assert.equal(existsSync(file), true, slide.file);
      assert.equal(slide.href.startsWith("/"), true, slide.href);
      if (slide.href.startsWith("/trades/")) {
        assert.equal(landing.has(slide.href.slice("/trades/".length)), true, slide.href);
      } else if (slide.href.startsWith("/tradies?trade=")) {
        const trade = decodeURIComponent(slide.href.slice("/tradies?trade=".length));
        assert.equal(TRADES.some((item) => item.slug === trade), true, trade);
      } else {
        assert.match(slide.href, /^\/categories(#(trade|training|health|business|engineering))?$/);
      }
      assert.equal(Boolean(slide.trade) !== Boolean(slide.labelKey), true, slide.id);
    }
  });

  it("translates slideshow headings, filters, controls, and extra captions in 24 languages", () => {
    const copyKeys = [
      "rolling",
      "rollingLead",
      "rollingCarousel",
      "filterAll",
      "filterTrades",
      "filterCivil",
      "filterGovernment",
      "filterCommercial",
      "filterProfessional",
      "filterTraining",
      "filterHealth",
      "previous",
      "next",
      "pause",
      "play",
      "illustrative",
    ] as const;
    assert.equal(LOCALES.length, 24);
    for (const locale of LOCALES) {
      const copy = HOME_PHOTO_COPY[locale.code];
      for (const key of copyKeys) {
        assert.equal(typeof copy[key], "string");
        assert.ok(copy[key].length > 0, `${locale.code} missing ${key}`);
      }
      const labels = HOME_SLIDE_LABELS[locale.code];
      for (const key of HOME_SLIDE_LABEL_KEYS) {
        assert.equal(typeof labels[key], "string");
        assert.ok(labels[key].length > 0, `${locale.code} missing ${key}`);
      }
      for (const key of HOME_SLIDE_EXTRA_LABEL_KEYS) {
        assert.equal(typeof HOME_SLIDE_EXTRA_LABELS[locale.code][key], "string");
        assert.ok(HOME_SLIDE_EXTRA_LABELS[locale.code][key].length > 0, `${locale.code} missing ${key}`);
      }
      assert.equal(typeof HOME_FIND_HEADING[locale.code], "string");
      assert.ok(HOME_FIND_HEADING[locale.code].length > 0, `${locale.code} missing find heading`);
      if (locale.code !== "en") {
        assert.notEqual(HOME_FIND_HEADING[locale.code], HOME_FIND_HEADING.en, locale.code);
      }
      if (locale.code !== "en") {
        assert.notEqual(copy.rolling, HOME_PHOTO_COPY.en.rolling, locale.code);
      }
    }
  });

  it("keeps the homepage hero, logo rules, and public copy intact", () => {
    const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
    const photos = readFileSync(new URL("../components/HomePhotos.tsx", import.meta.url), "utf8");
    const hero = readFileSync(new URL("../components/HomeHeroCopy.tsx", import.meta.url), "utf8");
    assert.match(home, /HomeRollingSlideshow/);
    assert.match(home, /<HomeRollingSlideshow placement="top" \/>[\s\S]*<HomeHeroCopy/);
    assert.equal(home.includes("<HomeRollingSlideshow />"), false);
    assert.match(photos, /Find a tradie or a professional|HOME_FIND_HEADING/);
    assert.match(photos, /prefers-reduced-motion/);
    assert.match(photos, /onPointerDown/);
    assert.match(photos, /scrollBy/);
    assert.match(photos, /offset\.current \+= direction \* step/);
    assert.match(photos, /onTouchStart/);
    assert.match(photos, /onTouchEnd/);
    assert.match(photos, /onClickCapture/);
    const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
    assert.match(css, /\.home-rolling-viewport \{[^}]*touch-action:\s*pan-y;/s);
    assert.match(css, /\.home-rolling-viewport\.is-static \{[^}]*touch-action:\s*pan-x pan-y;/s);
    assert.doesNotMatch(photos, /const signed = dir === "rtl"/);
    assert.doesNotMatch(photos, /const direction = dir === "rtl" \? -1 : 1/);
    assert.match(hero, /easyHeroTitle/);
    assert.doesNotMatch(home, /free quotes/i);
    assert.doesNotMatch(photos, /free quotes/i);
  });
});
