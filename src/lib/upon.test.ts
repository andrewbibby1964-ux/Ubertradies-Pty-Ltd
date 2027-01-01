import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { OPERATOR } from "./entity.ts";
import { LOCALES } from "./i18n/locales.ts";
import { getDictionary } from "./i18n/dictionaries.ts";
import { uponEn } from "./i18n/upon-en.ts";
import { uponOgCard, ogCardLines, OG_ABN_LINE, OG_OPERATOR, OG_SITE, OG_TAGLINE } from "./og-card.ts";
import { PUBLIC_SITEMAP_PATHS } from "./seo.ts";

const uponPage = readFileSync(new URL("../app/upon/page.tsx", import.meta.url), "utf8");
const uponOg = readFileSync(new URL("../app/upon/opengraph-image.tsx", import.meta.url), "utf8");
const uponTwitter = readFileSync(new URL("../app/upon/twitter-image.tsx", import.meta.url), "utf8");
const homeSource = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const footerSource = readFileSync(new URL("../components/SiteFooter.tsx", import.meta.url), "utf8");
const paymentsSource = readFileSync(new URL("../app/payments/page.tsx", import.meta.url), "utf8");
const howSource = readFileSync(new URL("../app/how-it-works/page.tsx", import.meta.url), "utf8");
const readinessSource = readFileSync(new URL("../app/readiness/page.tsx", import.meta.url), "utf8");
const highlightSource = readFileSync(new URL("../components/UponHighlight.tsx", import.meta.url), "utf8");
const pledgeNoticeSource = readFileSync(new URL("../components/UponPledgeNotice.tsx", import.meta.url), "utf8");
const seoSource = readFileSync(new URL("./seo.ts", import.meta.url), "utf8");
const llms = readFileSync(new URL("../../public/llms.txt", import.meta.url), "utf8");
const packDir = new URL("./i18n/upon-packs/", import.meta.url);

const FORBIDDEN_CLAIMS = [
  /(?<!not yet a )(?<!existing )registered charity/i,
  /is a registered charity/i,
  /tax-deductible donation/i,
  /tax deductible donation/i,
];

describe("UPON 10% proceeds pledge", () => {
  it("publishes an indexable /upon page with the pledge, mission, and UN disclaimer", () => {
    assert.match(uponPage, /path: "\/upon"/);
    assert.match(uponPage, /uponPageTitle/);
    assert.match(uponPage, /uponPledgeBody/);
    assert.match(uponPage, /uponIndependenceBody/);
    assert.match(uponPage, /uponFounderStatement/);
    assert.equal(
      uponEn.uponFounderStatement,
      "UPON (United People of Nations) is an independent initiative of Ubertradies founder Andrew Bibby. It has no connection with the United Nations.",
    );
    assert.match(uponPage, /uponStatusBody/);
    assert.match(uponPage, /uponLocalBody/);
    assert.match(uponPage, /uponMissionBody/);
    assert.match(uponPage, /uponFishBody/);
    assert.match(uponPage, /pageMetadata/);
    assert.match(uponOg, /uponOgCard/);
    assert.match(uponTwitter, /uponOgCard/);
    assert.match(uponEn.uponPledgeBody, /10% of all proceeds from Ubertradies go to UPON/);
    assert.match(uponEn.uponIndependenceBody, /NOT affiliated with, endorsed by, or connected to the United Nations/);
    assert.match(uponEn.uponStatusBody, /in formation \/ being established/);
    assert.match(uponEn.uponStatusBody, /not yet a registered charity/);
    assert.match(uponEn.uponIndependenceBody, /completely unaffiliated with the United Nations in any way, shape, or form/);
    assert.match(uponEn.uponLocalBody, /same local community/);
    assert.match(uponEn.uponMissionBody, /homelessness, housing/);
    assert.match(uponEn.uponFishBody, /teach them how to fish/);
    assert.match(uponEn.uponStatusBody, /does not claim that UPON is an existing registered charity/);
    assert.match(uponEn.uponStatusBody, /does not claim ACNC registration/);
    assert.doesNotMatch(uponEn.uponPageLead, /tax-deductible donation/i);
    assert.equal(OPERATOR.legalName, "UBERTRADIES PTY LTD");
    assert.doesNotMatch(uponPage, /gmail\.com/);
  });

  it("surfaces the pledge on the homepage, footer, credits, how-it-works, and trust pages", () => {
    assert.match(homeSource, /UponHighlight/);
    assert.match(highlightSource, /href="\/upon"/);
    assert.match(highlightSource, /uponHomeDisclaimer/);
    assert.match(footerSource, /href="\/upon"/);
    assert.match(footerSource, /uponFooterLink/);
    assert.match(footerSource, /uponFooterPledge/);
    assert.match(footerSource, /uponFounderStatement/);
    assert.match(highlightSource, /uponFounderStatement/);
    assert.match(pledgeNoticeSource, /uponFounderStatement/);
    assert.match(paymentsSource, /UponPledgeNotice/);
    assert.match(paymentsSource, /uponCreditsNote/);
    assert.match(howSource, /uponHowNote/);
    assert.match(readinessSource, /uponTrustNote/);
  });

  it("includes /upon in the public sitemap and llms.txt", () => {
    assert.equal(PUBLIC_SITEMAP_PATHS.includes("/upon"), true);
    assert.match(seoSource, /"\/upon"/);
    assert.match(llms, /https:\/\/ubertradies\.site\/upon/);
    assert.match(llms, /10% of all proceeds from Ubertradies go to UPON/);
    assert.match(
      llms,
      /UPON \(United People of Nations\) is an independent initiative of Ubertradies founder Andrew Bibby\. It has no connection with the United Nations\./,
    );
    assert.match(llms, /not affiliated with the United Nations/);
    assert.match(llms, /completely unaffiliated with the United Nations in any way, shape, or form/);
    assert.match(llms, /UBERTRADIES PTY LTD/);
    assert.doesNotMatch(llms, /gmail\.com/);
  });

  it("translates every UPON string in all 24 languages without missing pack keys", () => {
    const keys = Object.keys(uponEn) as Array<keyof typeof uponEn>;
    assert.equal(keys.length, 27);
    const packs = readdirSync(packDir).filter((name) => name.endsWith(".json"));
    assert.equal(packs.length, 23);
    for (const file of packs) {
      const pack = JSON.parse(readFileSync(new URL(file, packDir), "utf8")) as Record<string, string>;
      for (const key of keys) {
        assert.equal(typeof pack[key], "string", `${file} missing ${key}`);
        assert.ok(pack[key].trim().length > 0, `${file} empty ${key}`);
        assert.notEqual(pack[key], uponEn[key], `${file} still English for ${key}`);
      }
    }
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        assert.equal(typeof dictionary[key], "string");
        assert.ok(dictionary[key].length > 0, `${locale.code} missing ${key}`);
      }
      if (locale.code === "en") continue;
      assert.notEqual(dictionary.uponHomeTitle, uponEn.uponHomeTitle, locale.code);
      assert.notEqual(dictionary.uponIndependenceBody, uponEn.uponIndependenceBody, locale.code);
      assert.notEqual(dictionary.uponStatusBody, uponEn.uponStatusBody, locale.code);
      assert.match(dictionary.uponIndependenceBody, /UPON/);
      assert.match(dictionary.uponPledgeBody, /10/);
    }
  });

  it("keeps the dedicated OG card on the shared operator template", () => {
    const card = uponOgCard();
    assert.equal(card.headline, "10% of proceeds to UPON");
    assert.deepEqual(ogCardLines(card), [OG_OPERATOR, card.headline, OG_TAGLINE, OG_SITE, OG_ABN_LINE]);
  });

  it("does not present UPON as a registered or tax-deductible charity in public English copy", () => {
    const publicCopy = [
      uponEn.uponPageLead,
      uponEn.uponHomeBody,
      uponEn.uponPledgeBody,
      uponEn.uponCreditsNote,
      uponEn.uponHowNote,
      uponEn.uponTrustNote,
    ].join("\n");
    for (const claim of FORBIDDEN_CLAIMS) {
      assert.doesNotMatch(publicCopy, claim);
    }
    assert.match(uponEn.uponStatusBody, /does not claim/);
  });
});
