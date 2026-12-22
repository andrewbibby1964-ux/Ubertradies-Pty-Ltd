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

  it("requires legal name, medical registration, and qualification details for nursing", () => {
    const labels = credentialsForTrades(["nursing"]).map((item) => item.label);
    assert.ok(labels.includes("Legal name"));
    assert.ok(labels.includes("ABN or business registration"));
    assert.ok(labels.includes("Medical registration body and registration number"));
    assert.ok(labels.includes("Qualification, institution, and certificate number"));
    assert.ok(labels.includes("Professional indemnity insurer and policy number"));
  });

  it("requires Medicare, screening, and police-check details for medical and NDIS work", () => {
    const medicine = credentialsForTrades(["medicine"]).map((item) => item.label);
    assert.ok(medicine.includes("Medicare provider number"));
    const ndis = credentialsForTrades(["ndis-support"]).map((item) => item.label);
    assert.ok(ndis.includes("NDIS Worker Screening Check number"));
    assert.ok(ndis.includes("Working With Children Check number"));
    assert.ok(ndis.includes("National Police Check reference"));
  });

  it("flags missing medical registration details", () => {
    const missing = missingCredentialLabels(["medicine"], {
      legalName: "Alex Sample",
      abn: "72 702 459 256",
      qualificationName: "MBBS",
      qualificationInstitution: "Sample University",
      qualificationNumber: "QUAL-1",
      professionalIndemnityInsurer: "Sample Indemnity",
      professionalIndemnityPolicy: "PI-1",
    });
    assert.ok(missing.includes("Medical registration body and registration number"));
    assert.ok(missing.includes("Medicare provider number"));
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
