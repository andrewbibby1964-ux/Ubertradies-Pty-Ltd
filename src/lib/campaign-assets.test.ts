import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  GOOGLE_CUSTOMER_ADS,
  GOOGLE_DESCRIPTION_MAX,
  GOOGLE_HEADLINE_MAX,
  GOOGLE_SITELINK_MAX,
  GOOGLE_SITELINKS,
  GOOGLE_TRADIE_ADS,
  LINKEDIN_ADS,
  META_ADS,
  SHORT_SCRIPTS,
  allAdCopyStrings,
  googleAdCopyIssues,
} from "./ad-campaigns.ts";
import {
  CHANNEL_UTM,
  buildCampaignUrl,
  sanitizeCampaignName,
} from "./campaign.ts";
import { OPERATOR } from "./entity.ts";
import { LOCALES } from "./i18n/locales.ts";
import { getDictionary } from "./i18n/dictionaries.ts";
import { promoEn } from "./i18n/promo-en.ts";
import {
  OG_ABN_LINE,
  OG_OPERATOR,
  OG_SITE,
  OG_TAGLINE,
  advertiseOgCard,
  homeOgCard,
  ogCardLines,
  promoteOgCard,
  regionOgCard,
  tradeOgCard,
  uponOgCard,
} from "./og-card.ts";
import { renderOgImage } from "./og-image.ts";
import { qrSvg } from "./qr-svg.ts";

const FORBIDDEN = [
  "ubertradies@gmail.com",
  "ubertradies.org@gmail.com",
  "structural1964@gmail.com",
  "81 849 194 804",
  "59 633 765 992",
  "633 765 992",
  "350632C",
  "Structural Landscaping",
  "free quotes",
  "free quote",
];

const advertiseSource = readFileSync(new URL("../app/advertise/page.tsx", import.meta.url), "utf8");
const promoteSource = readFileSync(new URL("../app/promote/page.tsx", import.meta.url), "utf8");
const ogImageSource = readFileSync(new URL("./og-image.ts", import.meta.url), "utf8");
const homeOgSource = readFileSync(new URL("../app/opengraph-image.tsx", import.meta.url), "utf8");
const advertiseOgSource = readFileSync(new URL("../app/advertise/opengraph-image.tsx", import.meta.url), "utf8");
const promoteOgSource = readFileSync(new URL("../app/promote/opengraph-image.tsx", import.meta.url), "utf8");
const uponOgSource = readFileSync(new URL("../app/upon/opengraph-image.tsx", import.meta.url), "utf8");
const tradeOgSource = readFileSync(new URL("../app/trades/[slug]/opengraph-image.tsx", import.meta.url), "utf8");
const regionOgSource = readFileSync(new URL("../app/regions/[slug]/opengraph-image.tsx", import.meta.url), "utf8");

function walk(dir: URL, files: URL[] = []): URL[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const next = new URL(`${entry.name}${entry.isDirectory() ? "/" : ""}`, dir);
    if (entry.isDirectory()) walk(next, files);
    else files.push(next);
  }
  return files;
}

async function pngBytes(response: Response): Promise<Uint8Array> {
  assert.equal(response.ok, true);
  assert.match(response.headers.get("content-type") ?? "", /image\/png/);
  const bytes = new Uint8Array(await response.arrayBuffer());
  assert.equal(bytes[0], 0x89);
  assert.equal(bytes[1], 0x50);
  assert.equal(bytes[2], 0x4e);
  assert.equal(bytes[3], 0x47);
  assert.equal(bytes.length > 1000, true);
  return bytes;
}

describe("UTM campaign URLs", () => {
  it("builds clean trackable URLs for every destination and channel", () => {
    const home = buildCampaignUrl({
      destination: "home",
      channel: "google",
      campaign: "sydney-launch",
    });
    assert.equal(home, "https://ubertradies.site/?utm_source=google&utm_medium=cpc&utm_campaign=sydney-launch");

    const job = buildCampaignUrl({
      destination: "job",
      channel: "facebook",
      campaign: "Sydney Launch!",
    });
    assert.equal(
      job,
      "https://ubertradies.site/jobs/new?utm_source=facebook&utm_medium=social&utm_campaign=sydney-launch",
    );

    const register = buildCampaignUrl({
      destination: "register",
      channel: "email",
      campaign: "worker-drive",
    });
    assert.match(register, /\/register\?utm_source=email&utm_medium=email&utm_campaign=worker-drive/);

    const trade = buildCampaignUrl({
      destination: "trade",
      channel: "instagram",
      campaign: "plumber-week",
      tradeSlug: "plumber",
    });
    assert.match(trade, /\/trades\/plumber\?utm_source=instagram&utm_medium=social&utm_campaign=plumber-week/);

    const region = buildCampaignUrl({
      destination: "region",
      channel: "ute",
      campaign: "newcastle-ute",
      regionSlug: "newcastle",
    });
    assert.match(region, /\/regions\/newcastle\?utm_source=ute&utm_medium=qr&utm_campaign=newcastle-ute/);
  });

  it("maps every requested channel onto clean utm_source and utm_medium values", () => {
    assert.equal(CHANNEL_UTM.google.source, "google");
    assert.equal(CHANNEL_UTM.youtube.medium, "video");
    assert.equal(CHANNEL_UTM.radio.source, "radio");
    assert.equal(CHANNEL_UTM.newspaper.medium, "print");
    assert.equal(CHANNEL_UTM.flyer.source, "flyer");
    assert.equal(CHANNEL_UTM.whatsapp.medium, "messaging");
    assert.equal(CHANNEL_UTM.partner.source, "partner");
    assert.equal(sanitizeCampaignName("  Central Coast Launch  "), "central-coast-launch");
  });

  it("encodes a long campaign URL with the local QR generator", () => {
    const url = buildCampaignUrl({
      destination: "trade",
      channel: "youtube",
      campaign: "air-conditioning-solar-launch",
      tradeSlug: "air-conditioning-solar",
    });
    const svg = qrSvg(url);
    assert.match(svg, /^<svg /);
    assert.doesNotMatch(svg, /https?:\/\/(?!www\.w3\.org)/);
  });
});

describe("Advertising campaign pack compliance", () => {
  it("keeps Google Ads headlines, descriptions, and sitelinks within length limits", () => {
    assert.deepEqual(googleAdCopyIssues(), []);
    for (const headline of [...GOOGLE_CUSTOMER_ADS.headlines, ...GOOGLE_TRADIE_ADS.headlines]) {
      assert.equal(headline.length <= GOOGLE_HEADLINE_MAX, true, headline);
    }
    for (const description of [...GOOGLE_CUSTOMER_ADS.descriptions, ...GOOGLE_TRADIE_ADS.descriptions]) {
      assert.equal(description.length <= GOOGLE_DESCRIPTION_MAX, true, description);
    }
    for (const sitelink of GOOGLE_SITELINKS) {
      assert.equal(sitelink.text.length <= GOOGLE_SITELINK_MAX, true, sitelink.text);
    }
  });

  it("keeps paid-lead language and official operator details in copy-ready ads", () => {
    const blob = allAdCopyStrings().join("\n");
    assert.match(blob, /UBERTRADIES PTY LTD/);
    assert.match(blob, /72 702 459 256/);
    assert.match(blob, /ubertradies\.site/);
    assert.match(blob, /\+61 420 112 731/);
    assert.match(blob, /Paid trade leads/);
    assert.match(SHORT_SCRIPTS.radio15, /ubertradies\.site/);
    assert.match(SHORT_SCRIPTS.radio30, /\+61 420 112 731/);
    assert.match(SHORT_SCRIPTS.video15, /ubertradies\.site/);
    assert.match(SHORT_SCRIPTS.video30, /\+61 420 112 731/);
    assert.match(META_ADS.primaryText.join(" "), /paid/);
    assert.match(LINKEDIN_ADS.body.join(" "), /strata managers/);
    for (const needle of FORBIDDEN) {
      assert.equal(blob.toLowerCase().includes(needle.toLowerCase()), false, needle);
    }
    assert.equal(OPERATOR.legalName, "UBERTRADIES PTY LTD");
  });

  it("adds the campaign builder and ad pack to advertise and promote", () => {
    assert.match(advertiseSource, /CampaignBuilder/);
    assert.match(advertiseSource, /AdCampaignPack/);
    assert.match(promoteSource, /CampaignBuilder/);
    assert.match(promoteSource, /AdCampaignPack/);
  });
});

describe("Open Graph image cards and routes", () => {
  it("puts the required operator lines on every card model", () => {
    const cards = [
      homeOgCard(),
      advertiseOgCard(),
      promoteOgCard(),
      uponOgCard(),
      tradeOgCard("plumber"),
      regionOgCard("sydney"),
    ];
    for (const card of cards) {
      assert.ok(card);
      const lines = ogCardLines(card);
      assert.deepEqual(lines, [OG_OPERATOR, card.headline, OG_TAGLINE, OG_SITE, OG_ABN_LINE]);
      assert.equal(OG_OPERATOR, "UBERTRADIES PTY LTD");
      assert.equal(OG_TAGLINE, "Local & Global Trades, Skills & Professions");
      assert.equal(OG_SITE, "ubertradies.site");
      assert.equal(OG_ABN_LINE, "ABN 72 702 459 256");
    }
    assert.equal(tradeOgCard("plumber")?.headline, "Plumber");
    assert.equal(regionOgCard("central-coast")?.headline, "Central Coast");
    assert.equal(tradeOgCard("missing"), null);
  });

  it("loads local fonts and avoids remote font fetches in the OG renderer", () => {
    assert.match(ogImageSource, /src\/fonts/);
    assert.match(ogImageSource, /Outfit-Regular\.ttf/);
    assert.match(ogImageSource, /Outfit-Bold\.ttf/);
    assert.doesNotMatch(ogImageSource, /fonts\.google/);
    assert.doesNotMatch(ogImageSource, /fetch\(/);
    for (const source of [homeOgSource, advertiseOgSource, promoteOgSource, uponOgSource, tradeOgSource, regionOgSource]) {
      assert.match(source, /renderOgImage/);
      assert.match(source, /runtime = "nodejs"/);
    }
  });

  it("returns PNG responses from the shared OG image renderer", async () => {
    await pngBytes(await renderOgImage(homeOgCard()));
    await pngBytes(await renderOgImage(advertiseOgCard()));
    await pngBytes(await renderOgImage(promoteOgCard()));
    await pngBytes(await renderOgImage(uponOgCard()));
    const trade = tradeOgCard("electrician");
    const region = regionOgCard("newcastle");
    assert.ok(trade && region);
    await pngBytes(await renderOgImage(trade));
    await pngBytes(await renderOgImage(region));
  });
});

describe("Campaign chrome translations and source scan", () => {
  it("translates new campaign UI chrome in all 24 languages", () => {
    const keys = [
      "campaignBuilderTitle",
      "campaignCopyLink",
      "campaignPrintCard",
      "adPackTitle",
      "adPackGoogleTitle",
      "adPackPrintPoster",
    ] as const;
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        assert.equal(typeof dictionary[key], "string");
        assert.ok(dictionary[key].length > 0, `${locale.code} missing ${key}`);
      }
      if (locale.code === "en") continue;
      assert.notEqual(dictionary.campaignBuilderTitle, promoEn.campaignBuilderTitle, locale.code);
      assert.notEqual(dictionary.adPackTitle, promoEn.adPackTitle, locale.code);
      assert.notEqual(dictionary.campaignCopyLink, promoEn.campaignCopyLink, locale.code);
    }
  });

  it("keeps forbidden operator strings out of non-test site source", () => {
    const roots = [
      new URL("../", import.meta.url),
      new URL("../../public/", import.meta.url),
      new URL("../../scripts/", import.meta.url),
    ];
    const files = roots.flatMap((root) => walk(root)).filter((file) => {
      const path = file.pathname;
      return !path.endsWith(".test.ts") && !path.includes("/demos/");
    });
    for (const file of files) {
      if (!/\.(ts|tsx|txt|mjs|json|css|svg)$/.test(file.pathname)) continue;
      const source = readFileSync(file, "utf8");
      for (const needle of FORBIDDEN.filter((item) => item !== "free quotes" && item !== "free quote")) {
        assert.equal(source.includes(needle), false, `${file.pathname} contains ${needle}`);
      }
    }
  });
});
