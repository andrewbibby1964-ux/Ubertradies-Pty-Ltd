import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { CURRENT_STATUS, licencePlace, reviewVersion, staleChecks, STANDING_CHECKS, type CheckedDetails } from "./credential-checks.ts";
import { MARKETS } from "./constants.ts";
import { isSpecialLocation } from "./geo.ts";
import { isMistypedAbn } from "./legal-identity.ts";
import { contentDisposition } from "./tradie-documents.ts";

const details: CheckedDetails = {
  business_name: "Coast Plumbing",
  legal_name: "Coast Plumbing Pty Ltd",
  abn: "72 702 459 256",
  licence_number: "123456C",
  licence_type: "Plumber",
  licence_expiry: "2028-01-01",
  public_liability_insurer: "Insurer",
  public_liability_policy: "PL-1",
  public_liability_expiry: "2027-06-01",
  other: { qualification_number: "Q-1", wwcc_expiry: null },
  country: "Australia",
  trades: ["plumbing"],
  places: ["NSW, Australia"],
};
const none = { abn: false, licence: false, insurance: false, identity: false, other: false };

describe("Checks end when the details behind them change", () => {
  it("keeps checks when nothing relevant changed", () => {
    assert.deepEqual(staleChecks(details, { ...details }), none);
    assert.deepEqual(staleChecks({ ...details, legal_name: null }, { ...details, legal_name: "" }), none);
    assert.deepEqual(staleChecks({ ...details, licence_type: "N/A" }, { ...details, licence_type: null }), none);
  });

  it("reviews the status again when a credential without its own check changes", () => {
    const after = { ...details, other: { ...details.other, qualification_number: "Q-2" } };
    assert.deepEqual(staleChecks(details, after), { ...none, other: true });
    assert.deepEqual(staleChecks(details, { ...details, other: { qualification_number: "Q-1", wwcc_expiry: "N/A" } }), none);
    assert.notEqual(reviewVersion(details, []), reviewVersion(after, []));
  });

  it("counts insurance as current only with an end date that has not passed", () => {
    assert.match(STANDING_CHECKS.insurance, /coalesce\(d\.expiry_date, p\.public_liability_expiry\) >= current_date/);
  });

  it("ends only the check whose details changed", () => {
    assert.deepEqual(staleChecks(details, { ...details, abn: "other" }), { ...none, abn: true });
    assert.deepEqual(staleChecks(details, { ...details, licence_expiry: "2030-01-01" }), { ...none, licence: true });
    assert.deepEqual(staleChecks(details, { ...details, public_liability_expiry: "2030-01-01" }), {
      ...none,
      insurance: true,
    });
  });

  it("ends stale checks wherever a provider can change a reviewed detail", () => {
    const app = new URL("../app/api/", import.meta.url);
    const writers = (readdirSync(app, { recursive: true }) as string[])
      .filter((file) => file.endsWith("route.ts"))
      .map((file) => ({ file, source: readFileSync(new URL(file, app), "utf8") }))
      .filter(({ source }) =>
        /update tradie_profiles\s+set[^`]*\b(business_name|legal_name|abn|country|licence_number|public_liability_\w+|hbcf_\w+) =/.test(source),
      );
    assert.ok(writers.length >= 3);
    for (const { file, source } of writers) assert.match(source, /clearStaleChecks\(query/, file);
  });

  it("ends the licence check when the listing moves to another country", () => {
    assert.deepEqual(staleChecks(details, { ...details, country: "New Zealand" }), { ...none, licence: true });
  });

  it("ends every check when the listing takes another name", () => {
    const all = { abn: true, licence: true, insurance: true, identity: true, other: false };
    assert.deepEqual(staleChecks(details, { ...details, business_name: "Someone Else" }), all);
    assert.deepEqual(staleChecks(details, { ...details, legal_name: "Someone Else" }), all);
    assert.deepEqual(staleChecks({ ...details, legal_name: "Na" }, { ...details, legal_name: "N/A" }), all);
  });

  it("ends the licence check when a trade or place is added, and keeps it when one is dropped", () => {
    const wider = { ...none, licence: true };
    assert.deepEqual(staleChecks(details, { ...details, trades: ["electrical", "plumbing"] }), wider);
    assert.deepEqual(staleChecks(details, { ...details, trades: ["electrical"] }), wider);
    assert.deepEqual(staleChecks(details, { ...details, places: ["NSW, Australia", "VIC, Australia"] }), wider);
    assert.deepEqual(staleChecks({ ...details, trades: ["electrical", "plumbing"] }, details), none);
    assert.equal(licencePlace("Sydney", "Australia"), licencePlace("Newcastle", null));
    assert.notEqual(licencePlace("Sydney", "Australia"), licencePlace("Melbourne", "Australia"));
    assert.equal(licencePlace("Belfast", "United States"), "Belfast, United States");
    assert.equal(licencePlace("Kenya", "Kenya"), "Kenya");
  });

  it("ties an operator check to the details and evidence that were shown", () => {
    const version = reviewVersion(details, [{ id: "a" }, { id: "b" }]);
    assert.equal(reviewVersion({ ...details }, [{ id: "b" }, { id: "a" }]), version);
    assert.notEqual(reviewVersion({ ...details, licence_number: "other" }, [{ id: "a" }, { id: "b" }]), version);
    assert.notEqual(reviewVersion(details, [{ id: "a" }]), version);
    assert.notEqual(reviewVersion(details, [{ id: "a" }, { id: "c" }]), version);
    const route = readFileSync(new URL("../app/api/admin/tradies/[id]/route.ts", import.meta.url), "utf8");
    assert.match(route, /version !== body\.reviewVersion/);
  });

  it("ends a badge when the files reviewed for it expire, and ignores newer files until they are reviewed", () => {
    const queries = readFileSync(new URL("./queries.ts", import.meta.url), "utf8");
    for (const kind of ["licence", "insurance", "identity"] as const) {
      assert.match(STANDING_CHECKS[kind], /d\.review_status = 'checked'/);
      assert.ok(queries.includes("${STANDING_CHECKS." + kind + "} as " + kind + "_checked"), kind);
    }
  });

  it("does not mark existing details as checked without a review", () => {
    const migration = readFileSync(
      new URL("../../migrations/056_verification_documents_and_profile_stats.sql", import.meta.url),
      "utf8",
    );
    assert.doesNotMatch(migration, /_checked = true/);
  });

  it("describes the operator checks the same way in every language", () => {
    const stale = ["badgeAbnChecked", "badgeAbnHint", "badgeAbnExplain", "badgeLicenceMissing"];
    const packs = new URL("./i18n/improvements-packs/", import.meta.url);
    for (const file of readdirSync(packs)) {
      const pack = JSON.parse(readFileSync(new URL(file, packs), "utf8")) as Record<string, string>;
      for (const key of stale) assert.equal(pack[key], undefined, `${file} ${key}`);
    }
  });

  it("refuses a check that would not stand, whichever one is asked for", () => {
    const route = readFileSync(new URL("../app/api/admin/tradies/[id]/route.ts", import.meta.url), "utf8");
    for (const kind of ["licence", "insurance", "identity"]) {
      assert.ok(route.includes(`body.${kind}Checked === true && !saved?.${kind}`), kind);
    }
  });

  it("writes down the country that older areas in a listed city were already shown with", () => {
    const migration = readFileSync(new URL("../../migrations/059_service_area_countries.sql", import.meta.url), "utf8");
    const pairs = [...migration.matchAll(/\('([^']+)', '([^']+)'\)/g)].map(([, region, country]) => `${region}, ${country}`);
    const added = ["Glasgow", "Edinburgh", "Cardiff", "Belfast"];
    const listed = MARKETS.filter((market) => !isSpecialLocation(market.region) && !added.includes(market.region)).map(
      (market) => `${market.region}, ${market.country}`,
    );
    assert.deepEqual(pairs.sort(), listed.sort());
  });

  it("limits how many reminder emails one run attempts, and frees interrupted ones", () => {
    const expiry = readFileSync(new URL("./credential-expiry.ts", import.meta.url), "utf8");
    assert.match(expiry, /if \(attempts >= EMAIL_PER_DAY\) break;/);
    assert.match(expiry, /status = 'reserved' and created_at >= now\(\) - interval '1 hour'/);
  });

  it("shows Compliance Checked only while a check made against a document stands", () => {
    assert.doesNotMatch(CURRENT_STATUS, /abn_checked/);
    for (const check of Object.values(STANDING_CHECKS)) assert.ok(CURRENT_STATUS.includes(check));
    for (const file of ["./queries.ts", "./job-alerts.ts", "./briefing.ts", "../app/api/admin/metrics/route.ts"]) {
      const source = readFileSync(new URL(file, import.meta.url), "utf8");
      assert.match(source, /\$\{CURRENT_STATUS\}/, file);
      assert.doesNotMatch(source, /p\.verification_status/, file);
    }
  });

  it("applies the ABN checksum only to Australian businesses", () => {
    assert.equal(isMistypedAbn("11111111111", "Australia"), true);
    assert.equal(isMistypedAbn("11111111111", null), true);
    assert.equal(isMistypedAbn("11111111111", "Germany"), false);
    assert.equal(isMistypedAbn("N/A", "Australia"), false);
  });

  it("downloads evidence instead of opening it on the site", () => {
    assert.match(contentDisposition("a.pdf"), /^attachment;/);
    assert.equal(contentDisposition(`a'(1)\\".pdf`), `attachment; filename="a'(1).pdf"; filename*=UTF-8''a%27%281%29.pdf`);
  });
});
