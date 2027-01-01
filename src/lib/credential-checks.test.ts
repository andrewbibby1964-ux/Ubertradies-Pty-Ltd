import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { CURRENT_STATUS, licencePlace, reviewVersion, staleChecks, type CheckedDetails } from "./credential-checks.ts";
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
  trades: ["plumbing"],
  places: ["NSW, Australia"],
};
const none = { abn: false, licence: false, insurance: false, identity: false };

describe("Checks end when the details behind them change", () => {
  it("keeps checks when nothing relevant changed", () => {
    assert.deepEqual(staleChecks(details, { ...details }), none);
    assert.deepEqual(staleChecks({ ...details, legal_name: null }, { ...details, legal_name: "" }), none);
    assert.deepEqual(staleChecks({ ...details, licence_type: "N/A" }, { ...details, licence_type: null }), none);
  });

  it("ends only the check whose details changed", () => {
    assert.deepEqual(staleChecks(details, { ...details, abn: "other" }), { ...none, abn: true });
    assert.deepEqual(staleChecks(details, { ...details, licence_expiry: "2030-01-01" }), { ...none, licence: true });
    assert.deepEqual(staleChecks(details, { ...details, public_liability_expiry: "2030-01-01" }), {
      ...none,
      insurance: true,
    });
  });

  it("ends every check when the listing takes another name", () => {
    const all = { abn: true, licence: true, insurance: true, identity: true };
    assert.deepEqual(staleChecks(details, { ...details, business_name: "Someone Else" }), all);
    assert.deepEqual(staleChecks(details, { ...details, legal_name: "Someone Else" }), all);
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
    assert.match(queries, /d\.review_status = 'checked'/);
    assert.match(queries, /evidenceCurrent\("licence"\)\}\) as licence_checked/);
    assert.match(queries, /evidenceCurrent\("insurance"\)\}\) as insurance_checked/);
    assert.match(queries, /evidenceCurrent\("identity"\)\}\) as identity_checked/);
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

  it("shows Compliance Checked only while at least one check stands", () => {
    assert.match(CURRENT_STATUS, /not \(p\.abn_checked or p\.licence_checked/);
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
