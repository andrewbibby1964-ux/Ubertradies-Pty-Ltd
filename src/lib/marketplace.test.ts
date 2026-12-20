import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AUSTRALIAN_REGIONS,
  AUSTRALIAN_STATES,
  CURRENT_LAUNCH_PHASE,
  PUBLIC_ROADMAP,
  isActiveRegion,
  launchSequenceCopy,
} from "./constants.ts";
import { LIVE_MARKETPLACE_NOTICE, OPERATOR } from "./entity.ts";
import { CLARITY_CARDS, READINESS_CHECKS, READINESS_PILLARS, completedReadinessCount, emptyReadinessState } from "./readiness.ts";

describe("Australia-wide launch", () => {
  it("keeps live trading on the Australia-wide phase", () => {
    assert.equal(CURRENT_LAUNCH_PHASE, "australia");
    assert.equal(isActiveRegion("Sydney"), true);
    assert.equal(isActiveRegion("Melbourne"), true);
    assert.equal(isActiveRegion("Darwin"), true);
    assert.equal(isActiveRegion("Auckland"), false);
    assert.equal(isActiveRegion("London"), false);
  });

  it("covers all eight states and territories", () => {
    assert.deepEqual(
      AUSTRALIAN_STATES.map((state) => state.code),
      ["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"],
    );
    for (const region of ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide", "Hobart", "Canberra", "Darwin"]) {
      assert.equal(AUSTRALIAN_REGIONS.includes(region), true);
    }
  });

  it("publishes the honest expansion roadmap", () => {
    assert.match(launchSequenceCopy(), /Live now: Australia-wide/);
    assert.match(launchSequenceCopy(), /Next: New Zealand/);
    assert.match(launchSequenceCopy(), /Then: United Kingdom/);
    assert.match(launchSequenceCopy(), /Global/);
    assert.equal(PUBLIC_ROADMAP[0]?.status, "live");
  });
});

describe("Readiness hub", () => {
  it("keeps eight pillars, eight checks, and four safety cards", () => {
    assert.equal(READINESS_PILLARS.length, 8);
    assert.equal(READINESS_CHECKS.length, 8);
    assert.equal(CLARITY_CARDS.length, 4);
    assert.equal(completedReadinessCount(emptyReadinessState()), 0);
  });
});

describe("Public operator copy", () => {
  it("names only UBERTRADIES PTY LTD", () => {
    assert.equal(OPERATOR.legalName, "UBERTRADIES PTY LTD");
    assert.equal(OPERATOR.abn, "72 702 459 256");
    assert.equal(OPERATOR.contactEmail, "ubertradies@gmail.com");
    assert.doesNotMatch(LIVE_MARKETPLACE_NOTICE, /81 849 194 804/);
    assert.doesNotMatch(LIVE_MARKETPLACE_NOTICE, /structural1964@gmail.com/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /Australia-wide/);
  });
});
