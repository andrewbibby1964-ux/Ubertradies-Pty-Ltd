import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildingContractForJob,
  fairTradingContractForAmount,
  jobNeedsBuildingContract,
} from "./building-contracts.ts";

describe("Building contracts", () => {
  it("requires the NSW small and large job contracts at the published amounts", () => {
    const small = buildingContractForJob({
      trade: "electrical",
      amount: 8000,
      country: "Australia",
      region: "Sydney",
      propertyKind: "residential",
    });
    assert.equal(small.requirement, "required");
    assert.match(small.contractName, /Fair Trading/);
    assert.match(small.contractName, /\$5,000/);

    const large = buildingContractForJob({
      trade: "building",
      amount: 25000,
      country: "Australia",
      region: "Sydney",
      propertyKind: "residential",
    });
    assert.equal(large.requirement, "required");
    assert.match(large.contractName, /Fair Trading/);
    assert.match(large.contractName, /\$20,000/);
    assert.equal(large.needsStageSchedule, true);
    assert.equal(fairTradingContractForAmount(8000).size, "small");
    assert.equal(fairTradingContractForAmount(25000).size, "large");
  });

  it("uses the Victorian, Queensland, and New Zealand thresholds", () => {
    assert.equal(
      jobNeedsBuildingContract({
        trade: "building",
        amount: 12000,
        country: "Australia",
        region: "Melbourne",
        propertyKind: "residential",
      }),
      true,
    );
    assert.equal(
      jobNeedsBuildingContract({
        trade: "electrical",
        amount: 12000,
        country: "Australia",
        region: "Melbourne",
        propertyKind: "residential",
      }),
      false,
    );
    assert.equal(
      jobNeedsBuildingContract({
        trade: "plumbing",
        amount: 4000,
        country: "Australia",
        region: "Brisbane",
        propertyKind: "residential",
      }),
      true,
    );
    assert.equal(
      jobNeedsBuildingContract({
        trade: "building",
        amount: 30000,
        country: "New Zealand",
        region: "Auckland",
        propertyKind: "residential",
      }),
      true,
    );
  });

  it("does not apply residential contract thresholds to commercial jobs", () => {
    const rule = buildingContractForJob({
      trade: "building",
      amount: 40000,
      country: "Australia",
      region: "Sydney",
      propertyKind: "commercial",
    });
    assert.equal(rule.requirement, "recommended");
  });
});
