import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { after, describe, it } from "node:test";
import { getCreditBalance } from "./credit-ledger.ts";
import { closeLocalDb, sqlOne } from "./db.ts";
import { OPERATOR } from "./entity.ts";
import {
  NSW_LOCATIONS,
  REFERRAL_AWARD_CAP,
  REFERRAL_BONUS_CREDITS,
  foundingProfilePath,
  resolveRegionParam,
} from "./founding.ts";
import { applyReferralForExistingUser, referralStats, registerMarketplaceAccount } from "./founding-register.ts";
import { foundingEn } from "./i18n/founding-en.ts";
import { LOCALES } from "./i18n/locales.ts";
import { en, getDictionary } from "./i18n/dictionaries.ts";
import { PUBLIC_SITEMAP_PATHS } from "./seo.ts";

const FORBIDDEN = [
  "ubertradies@gmail.com",
  "ubertradies.org@gmail.com",
  "structural1964@gmail.com",
  "81 849 194 804",
  "59 633 765 992",
  "633 765 992",
  "350632C",
  "Structural Landscaping",
  "Sample / Demo",
];

const locationPage = readFileSync(new URL("../app/locations/[slug]/page.tsx", import.meta.url), "utf8");
const registerPage = readFileSync(new URL("../app/register/page.tsx", import.meta.url), "utf8");
const footer = readFileSync(new URL("../components/SiteFooter.tsx", import.meta.url), "utf8");
const tradies = readFileSync(new URL("../app/tradies/page.tsx", import.meta.url), "utf8");
const postJob = readFileSync(new URL("../app/post-job/layout.tsx", import.meta.url), "utf8");
const benchmarks = readFileSync(new URL("../app/benchmarks/page.tsx", import.meta.url), "utf8");
const sitemap = readFileSync(new URL("./sitemap-entries.ts", import.meta.url), "utf8");
const migration = readFileSync(new URL("../../migrations/047_founding_referrals.sql", import.meta.url), "utf8");
const rankMigration = readFileSync(new URL("../../migrations/048_founding_rank_unique.sql", import.meta.url), "utf8");
const registerLib = readFileSync(new URL("./founding-register.ts", import.meta.url), "utf8");
const creditLedger = readFileSync(new URL("./credit-ledger.ts", import.meta.url), "utf8");
const dashboard = readFileSync(new URL("../app/dashboard/page.tsx", import.meta.url), "utf8");
const profile = readFileSync(new URL("../app/tradie/profile/page.tsx", import.meta.url), "utf8");
const shareCard = readFileSync(new URL("../components/ShareFoundingProfile.tsx", import.meta.url), "utf8");

function uniqueEmail(prefix: string): string {
  return `${prefix}.${Date.now()}.${Math.random().toString(16).slice(2)}@founding-test.ubertradies.site`;
}

async function registerTradie(overrides: Record<string, unknown> = {}) {
  const email = typeof overrides.email === "string" ? overrides.email : uniqueEmail("tradie");
  const result = await registerMarketplaceAccount({
    name: "Harbour Electrical Co",
    email,
    password: "founding-pass-1",
    role: "tradie",
    phone: "0412 345 678",
    suburb: "Gosford 2250",
    region: "central-coast",
    country: "Australia",
    trade: "electrician",
    leadDeliveryChannel: "both",
    privacyAccepted: true,
    ...overrides,
    email,
  });
  assert.equal(result.ok, true, result.ok ? "" : result.error);
  if (!result.ok) throw new Error(result.error);
  return result;
}

after(async () => {
  await closeLocalDb();
});

describe("Founding tradie signup, NSW pages, and referrals", () => {
  it("resolves NSW slugs and builds shareable profile links", () => {
    assert.equal(resolveRegionParam("sydney"), "Sydney");
    assert.equal(resolveRegionParam("central-coast"), "Central Coast");
    assert.equal(resolveRegionParam("newcastle"), "Newcastle");
    assert.equal(foundingProfilePath("abc", "REF12345"), "/tradies/abc?ref=REF12345");
    assert.equal(NSW_LOCATIONS.length, 3);
  });

  it("awards 10 bonus credits for a valid referral and blocks self-referral and duplicates", async () => {
    const referrer = await registerTradie({ name: "Referrer Electrical" });
    assert.ok(referrer.referralCode);
    assert.equal(referrer.foundingMember, true);
    const before = await getCreditBalance(referrer.user.id);

    const referred = await registerTradie({
      name: "Referred Plumbing",
      trade: "plumbing",
      referralCode: referrer.referralCode,
    });
    assert.equal(referred.referralAwarded, true);
    const after = await getCreditBalance(referrer.user.id);
    assert.equal(after, before + REFERRAL_BONUS_CREDITS);

    const stats = await referralStats(referrer.user.id);
    assert.equal(stats.referralCount, 1);
    assert.equal(stats.bonusCredits, REFERRAL_BONUS_CREDITS);

    const duplicate = await applyReferralForExistingUser(referred.user.id, referred.user.email, referrer.referralCode!);
    assert.equal(duplicate, false);
    assert.equal(await getCreditBalance(referrer.user.id), after);

    const self = await applyReferralForExistingUser(referrer.user.id, referrer.user.email, referrer.referralCode!);
    assert.equal(self, false);
    assert.equal(await getCreditBalance(referrer.user.id), after);

    const award = await sqlOne<{ credits_awarded: string }>(
      `select credits_awarded::text as credits_awarded from referral_awards where referred_user_id = $1`,
      [referred.user.id],
    );
    assert.equal(Number(award?.credits_awarded), 10);
    assert.equal(REFERRAL_AWARD_CAP, 10);
  });

  it("registers the explicit primary trade when a leftover specialty belongs to another trade", async () => {
    const result = await registerTradie({
      name: "Trade Switch Plumbing",
      trade: "plumbing",
      specialty: "electrician",
    });
    const trades = await sqlOne<{ trade_slug: string }>(
      `select trade_slug from tradie_trades where tradie_id = $1`,
      [result.profileId],
    );
    assert.equal(trades?.trade_slug, "plumbing");
  });

  it("publishes the three NSW location pages, sitemap paths, and inbound links", () => {
    for (const path of ["/locations/sydney", "/locations/central-coast", "/locations/newcastle"] as const) {
      assert.equal(PUBLIC_SITEMAP_PATHS.includes(path), true, path);
    }
    assert.match(locationPage, /RATE_INDEX_TRADES/);
    assert.match(locationPage, /CITY_RATE_ROWS/);
    assert.match(locationPage, /BENCHMARK_SOURCES/);
    assert.match(locationPage, /BENCHMARK_DISCLAIMER/);
    assert.match(locationPage, /locationsClaimCta/);
    assert.match(locationPage, /locationsPostJobCta/);
    assert.match(locationPage, /A\$1,200/);
    assert.match(locationPage, /locationPageJsonLd/);
    assert.match(footer, /\/locations\/sydney/);
    assert.match(footer, /\/locations\/central-coast/);
    assert.match(footer, /\/locations\/newcastle/);
    assert.match(tradies, /NswLocationLinks/);
    assert.match(postJob, /NswLocationLinks/);
    assert.match(benchmarks, /NswLocationLinks/);
    assert.match(sitemap, /PUBLIC_SITEMAP_PATHS/);
    assert.match(registerPage, /foundingSignupTitle/);
    assert.match(registerPage, /referralCode/);
    assert.match(registerPage, /setSpecialtySlug\(""\)/);
    assert.match(locationPage, /GST \/ year/);
    assert.doesNotMatch(locationPage, /GST \/ month/);
    assert.match(dashboard, /ShareFoundingProfile/);
    assert.match(profile, /ShareFoundingProfile/);
    assert.match(shareCard, /shareProfileCopy/);
    assert.match(shareCard, /navigator.share/);
    assert.match(migration, /referral_awards/);
    assert.match(migration, /founding_member/);
    assert.match(rankMigration, /idx_tradie_profiles_founding_rank/);
    assert.match(registerLib, /pg_advisory_xact_lock\(7272747\)/);
    assert.match(creditLedger, /interval '12 months'/);
    assert.doesNotMatch(migration, /insert into tradie_profiles/i);
  });

  it("localizes founding, share, and location copy in every language", () => {
    const keys = Object.keys(foundingEn) as Array<keyof typeof foundingEn>;
    const packs = readdirSync(new URL("./i18n/founding-packs/", import.meta.url)).filter((name) => name.endsWith(".json"));
    assert.equal(packs.length, 23);
    const brandKeys = new Set(["shareProfileFacebook", "shareProfileX", "shareProfileSms"]);
    for (const file of packs) {
      const pack = JSON.parse(readFileSync(new URL(`./i18n/founding-packs/${file}`, import.meta.url), "utf8")) as Record<
        string,
        string
      >;
      for (const key of keys) {
        assert.equal(typeof pack[key], "string", `${file} missing ${key}`);
        assert.ok(pack[key].trim().length > 0, `${file} empty ${key}`);
        if (!brandKeys.has(key)) {
          assert.notEqual(pack[key], foundingEn[key], `${file} still English for ${key}`);
        }
      }
      assert.match(pack.locationsPostJobCta, /\{region\}/);
      assert.match(pack.locationsYearlyPacksLead, /A\$30/);
      assert.match(pack.locationsYearlyPacksLead, /A\$1[,.]200/);
      assert.match(pack.locationsYearlyPacksLead, /UPON/);
    }
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        assert.equal(typeof dictionary[key], "string");
        assert.ok(dictionary[key].length > 0, `${locale.code} missing ${key}`);
      }
      if (locale.code === "en") continue;
      assert.notEqual(dictionary.foundingSignupTitle, en.foundingSignupTitle, locale.code);
      assert.notEqual(dictionary.shareProfileTitle, en.shareProfileTitle, locale.code);
      assert.notEqual(dictionary.locationsSydneyTitle, en.locationsSydneyTitle, locale.code);
    }
  });

  it("keeps forbidden, seeded, and unofficial contact strings out of the new surfaces", () => {
    const sources = [locationPage, registerPage, footer, shareCard, JSON.stringify(foundingEn)];
    assert.match(migration, /ubertradies\.example/);
    assert.doesNotMatch(migration, /insert into jobs/i);
    for (const source of sources) {
      for (const needle of FORBIDDEN) {
        assert.equal(source.includes(needle), false, needle);
      }
      assert.doesNotMatch(source, /gmail\.com/);
    }
    assert.equal(OPERATOR.legalName, "UBERTRADIES PTY LTD");
    assert.equal(OPERATOR.abn, "72 702 459 256");
    assert.equal(OPERATOR.phone, "+61 420 112 731");
  });
});
