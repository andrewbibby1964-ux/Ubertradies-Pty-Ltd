import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AUSTRALIAN_REGIONS,
  AUSTRALIAN_STATES,
  CURRENT_LAUNCH_PHASE,
  LIVE_COUNTRIES,
  LIVE_REGIONS,
  NEW_ZEALAND_REGIONS,
  PUBLIC_ROADMAP,
  UNITED_KINGDOM_REGIONS,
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

describe("Australia, New Zealand, and United Kingdom launch", () => {
  it("keeps live trading on the United Kingdom phase", () => {
    assert.equal(CURRENT_LAUNCH_PHASE, "united_kingdom");
    assert.equal(isActiveRegion("Sydney"), true);
    assert.equal(isActiveRegion("Melbourne"), true);
    assert.equal(isActiveRegion("Darwin"), true);
    assert.equal(isActiveRegion("Auckland"), true);
    assert.equal(isActiveRegion("Wellington"), true);
    assert.equal(isActiveRegion("Christchurch"), true);
    assert.equal(isActiveRegion("Hamilton"), true);
    assert.equal(isActiveRegion("Tauranga"), true);
    assert.equal(isActiveRegion("Queenstown"), true);
    assert.equal(isActiveRegion("Dunedin"), true);
    assert.equal(isActiveRegion("London"), true);
    assert.equal(isActiveRegion("Manchester"), true);
    assert.equal(isActiveRegion("Birmingham"), true);
    assert.equal(isActiveRegion("Edinburgh"), true);
    assert.equal(isActiveRegion("Glasgow"), true);
    assert.equal(isActiveRegion("Cardiff"), true);
    assert.equal(isActiveRegion("Belfast"), true);
    assert.equal(isHeldRegion("London"), false);
    assert.equal(isHeldRegion("Singapore"), true);
    assert.equal(isHeldRegion("Toronto"), true);
    assert.equal(isActiveRegion("New York"), false);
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

  it("covers the major New Zealand regions", () => {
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
      assert.equal(LIVE_REGIONS.includes(region), true);
    }
    assert.equal(regionsForCountry("New Zealand").includes("Auckland"), true);
    assert.equal(regionsForCountry("Australia").includes("Sydney"), true);
  });

  it("covers the major United Kingdom regions", () => {
    for (const region of [
      "London",
      "Manchester",
      "Birmingham",
      "Edinburgh",
      "Glasgow",
      "Cardiff",
      "Belfast",
      "Wider United Kingdom",
    ]) {
      assert.equal(UNITED_KINGDOM_REGIONS.includes(region), true);
      assert.equal(LIVE_REGIONS.includes(region), true);
    }
    assert.deepEqual([...LIVE_COUNTRIES], ["Australia", "New Zealand", "United Kingdom"]);
    assert.equal(regionsForCountry("United Kingdom").includes("London"), true);
    assert.equal(regionsForCountry("Canada").length, 0);
  });

  it("publishes the honest expansion roadmap", () => {
    assert.match(launchSequenceCopy(), /Live now: Australia & New Zealand/);
    assert.match(launchSequenceCopy(), /Live now: United Kingdom/);
    assert.match(launchSequenceCopy(), /Next: Global/);
    assert.equal(PUBLIC_ROADMAP[0]?.status, "live");
    assert.equal(PUBLIC_ROADMAP[1]?.status, "live");
    assert.equal(PUBLIC_ROADMAP[2]?.status, "next");
    assert.doesNotMatch(launchSequenceCopy(), /Next: United Kingdom/);
    assert.doesNotMatch(launchSequenceCopy(), /Next: New Zealand/);
  });

  it("keeps AUD for Australia, NZD for New Zealand, and GBP for the United Kingdom", () => {
    assert.equal(currencyForRegion("Sydney"), "AUD");
    assert.equal(currencyForRegion("Melbourne"), "AUD");
    assert.equal(currencyForRegion("Auckland"), "NZD");
    assert.equal(currencyForRegion("Queenstown"), "NZD");
    assert.equal(currencyForRegion("London"), "GBP");
    assert.equal(currencyForRegion("Edinburgh"), "GBP");
    assert.equal(stripeCurrencyForRegion("Darwin"), "aud");
    assert.equal(stripeCurrencyForRegion("Dunedin"), "nzd");
    assert.equal(stripeCurrencyForRegion("Belfast"), "gbp");
  });
});

describe("Readiness hub", () => {
  it("keeps eight pillars, eight checks, and four safety cards", () => {
    assert.equal(READINESS_PILLARS.length, 8);
    assert.equal(READINESS_CHECKS.length, 8);
    assert.equal(CLARITY_CARDS.length, 4);
    assert.equal(completedReadinessCount(emptyReadinessState()), 0);
  });

  it("points New Zealand and United Kingdom users at the responsible authorities", () => {
    const licensing = PATHWAYS.find((pathway) => pathway.id === "licensing");
    assert.ok(licensing);
    const labels = licensing.links.map((link) => `${link.label} ${link.href} ${link.note}`).join(" ");
    assert.match(labels, /Licensed Building Practitioners/);
    assert.match(labels, /Electrical Workers Registration Board/);
    assert.match(labels, /Plumbers, Gasfitters and Drainlayers Board/);
    assert.match(labels, /WorkSafe New Zealand/);
    assert.match(labels, /Gas Safe Register/);
    assert.match(labels, /competent person/i);
    assert.match(labels, /Health and Safety Executive/);
    assert.match(labels, /CSCS/);
    assert.match(LICENSING_CAVEAT, /Licensed Building Practitioners/);
    assert.match(LICENSING_CAVEAT, /Gas Safe Register/);
    assert.match(LICENSING_CAVEAT, /not a regulator, insurer, employer, or licensing authority/);
    const place = CLARITY_CARDS.find((card) => card.title === "Check the place");
    assert.ok(place);
    assert.match(place.body, /United Kingdom/);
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
    assert.match(LIVE_MARKETPLACE_NOTICE, /Australia/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /New Zealand/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /United Kingdom/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /AUD/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /NZD/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /GBP/);
  });
});
