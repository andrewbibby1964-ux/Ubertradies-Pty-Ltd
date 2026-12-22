import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { credentialsForTrades, jobNeedsHbcf, missingCredentialLabels } from "./credentials.ts";

describe("Credential categories", () => {
  it("requires ABN, trade licence, public liability, and HBCF for building work", () => {
    const labels = credentialsForTrades(["building"]).map((item) => item.label);
    assert.ok(labels.includes("ABN or business registration"));
    assert.ok(labels.includes("Trade or building licence number"));
    assert.ok(labels.includes("Public and products liability"));
    assert.ok(labels.includes("HBCF provider and policy number"));
  });

  it("requires professional registration and indemnity for nursing", () => {
    const labels = credentialsForTrades(["nursing"]).map((item) => item.label);
    assert.ok(labels.includes("ABN or business registration"));
    assert.ok(labels.includes("Licence, registration, or practising number"));
    assert.ok(labels.includes("Qualification"));
    assert.ok(labels.includes("Professional indemnity insurer and policy number"));
  });

  it("flags missing building credentials", () => {
    const missing = missingCredentialLabels(["building"], { abn: "72 702 459 256" });
    assert.ok(missing.includes("Trade or building licence number"));
    assert.ok(missing.includes("Public and products liability"));
    assert.ok(missing.includes("HBCF provider and policy number"));
  });

  it("requires HBCF checks for residential building jobs over $20,000", () => {
    assert.equal(jobNeedsHbcf("building", 15000, 25000), true);
    assert.equal(jobNeedsHbcf("building", 5000, 12000), false);
    assert.equal(jobNeedsHbcf("nursing", null, 40000), false);
  });
});
