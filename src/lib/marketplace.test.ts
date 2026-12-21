import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  AUSTRALIAN_REGIONS,
  AUSTRALIAN_STATES,
  CURRENT_LAUNCH_PHASE,
  LIVE_COUNTRIES,
  LIVE_REGIONS,
  NEW_ZEALAND_REGIONS,
  PUBLIC_ROADMAP,
  currencyForRegion,
  isActiveRegion,
  isHeldRegion,
  launchSequenceCopy,
  regionsForCountry,
  stripeCurrencyForRegion,
} from "./constants.ts";
import { LICENSING_CAVEAT, LIVE_MARKETPLACE_NOTICE, OPERATOR } from "./entity.ts";
import { PATHWAYS } from "./pathways.ts";
import { CLARITY_CARDS, READINESS_CHECKS, READINESS_PILLARS, completedReadinessCount, emptyReadinessState } from "./readiness.ts";

describe("Australia pilot launch", () => {
  it("opens only the three NSW pilot regions", () => {
    assert.equal(CURRENT_LAUNCH_PHASE, "nsw");
    assert.equal(isActiveRegion("Sydney"), true);
    assert.equal(isActiveRegion("Newcastle"), true);
    assert.equal(isActiveRegion("Central Coast"), true);
    assert.equal(isActiveRegion("Melbourne"), false);
    assert.equal(isActiveRegion("Auckland"), false);
    assert.equal(isActiveRegion("London"), false);
    assert.equal(isHeldRegion("London"), true);
    assert.equal(LIVE_REGIONS.includes("Sydney"), true);
    assert.equal(LIVE_REGIONS.includes("Newcastle"), true);
    assert.equal(LIVE_REGIONS.includes("Central Coast"), true);
    assert.equal(LIVE_REGIONS.includes("Worldwide"), false);
  });

  it("covers all eight Australian states and territories", () => {
    assert.deepEqual(
      AUSTRALIAN_STATES.map((state) => state.code),
      ["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"],
    );
    for (const region of ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide", "Hobart", "Canberra", "Darwin"]) {
      assert.equal(AUSTRALIAN_REGIONS.includes(region), true);
    }
  });

  it("keeps wider market data held outside the pilot", () => {
    for (const region of [
      "Auckland",
      "Wellington",
      "Christchurch",
      "Hamilton",
      "Tauranga",
      "Queenstown",
      "Dunedin",
      "Wider New Zealand",
    ]) {
      assert.equal(NEW_ZEALAND_REGIONS.includes(region), true);
      assert.equal(LIVE_REGIONS.includes(region), false);
    }
    assert.equal(LIVE_COUNTRIES.includes("Australia"), true);
    assert.equal(LIVE_COUNTRIES.includes("United Kingdom"), false);
    assert.equal(LIVE_COUNTRIES.includes("Worldwide"), false);
    assert.equal(regionsForCountry("New Zealand").includes("Auckland"), false);
    assert.equal(regionsForCountry("Australia").includes("Sydney"), true);
    assert.equal(regionsForCountry("United Kingdom").includes("London"), false);
  });

  it("publishes the Australia pilot roadmap", () => {
    assert.match(launchSequenceCopy(), /Australia-first preview/);
    assert.match(launchSequenceCopy(), /Sydney, Newcastle and the Central Coast/);
    assert.match(launchSequenceCopy(), /remain disabled/);
    assert.equal(PUBLIC_ROADMAP[0]?.status, "live");
    assert.equal(PUBLIC_ROADMAP.slice(1).every((step) => step.status === "next"), true);
    assert.doesNotMatch(launchSequenceCopy(), /Next: United Kingdom/);
  });

  it("keeps the job market currency", () => {
    assert.equal(currencyForRegion("Sydney"), "AUD");
    assert.equal(currencyForRegion("Melbourne"), "AUD");
    assert.equal(currencyForRegion("Auckland"), "NZD");
    assert.equal(currencyForRegion("Queenstown"), "NZD");
    assert.equal(currencyForRegion("London"), "GBP");
    assert.equal(currencyForRegion("Toronto"), "CAD");
    assert.equal(currencyForRegion("New York"), "USD");
    assert.equal(currencyForRegion("Singapore"), "SGD");
    assert.equal(stripeCurrencyForRegion("Darwin"), "aud");
    assert.equal(stripeCurrencyForRegion("Dunedin"), "nzd");
    assert.equal(stripeCurrencyForRegion("London"), "gbp");
  });
});

describe("Readiness hub", () => {
  it("keeps eight pillars, eight checks, and four safety cards", () => {
    assert.equal(READINESS_PILLARS.length, 8);
    assert.equal(READINESS_CHECKS.length, 8);
    assert.equal(CLARITY_CARDS.length, 4);
    assert.equal(completedReadinessCount(emptyReadinessState()), 0);
  });

  it("points New Zealand users at the responsible authorities", () => {
    const licensing = PATHWAYS.find((pathway) => pathway.id === "licensing");
    assert.ok(licensing);
    const labels = licensing.links.map((link) => `${link.label} ${link.href} ${link.note}`).join(" ");
    assert.match(labels, /Licensed Building Practitioners/);
    assert.match(labels, /Electrical Workers Registration Board/);
    assert.match(labels, /Plumbers, Gasfitters and Drainlayers Board/);
    assert.match(labels, /WorkSafe New Zealand/);
    assert.match(LICENSING_CAVEAT, /responsible NSW or Australian authority/);
    assert.match(LICENSING_CAVEAT, /does not claim automatic government/);
  });
});

describe("Public operator copy", () => {
  it("names only UBERTRADIES PTY LTD", () => {
    assert.equal(OPERATOR.legalName, "UBERTRADIES PTY LTD");
    assert.equal(OPERATOR.abn, "72 702 459 256");
    assert.equal(OPERATOR.acn, "702 459 256");
    assert.equal(OPERATOR.contactEmail, "ubertradies@gmail.com");
    assert.doesNotMatch(LIVE_MARKETPLACE_NOTICE, /81 849 194 804/);
    assert.doesNotMatch(LIVE_MARKETPLACE_NOTICE, /59 633 765 992/);
    assert.doesNotMatch(LIVE_MARKETPLACE_NOTICE, /structural1964@gmail.com/);
    assert.doesNotMatch(LIVE_MARKETPLACE_NOTICE, /Structural Landscaping/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /Australia-first preview/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /Sydney, Newcastle and the Central Coast/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /payments, payouts/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /not enabled/);
  });

  it("gates operator tools to the Uber Tradies contact email", () => {
    const operatorSource = readFileSync(new URL("./operator.ts", import.meta.url), "utf8");
    assert.match(operatorSource, /OPERATOR\.contactEmail/);
    assert.doesNotMatch(operatorSource, /structural1964@gmail\.com/);
    assert.equal(OPERATOR.contactEmail, "ubertradies@gmail.com");
  });
});
