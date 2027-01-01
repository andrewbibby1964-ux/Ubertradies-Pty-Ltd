import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { TRADES } from "./constants.ts";
import {
  credentialsForTrades,
  credentialSupplied,
  jobNeedsHbcf,
  missingCredentialLabels,
  missingHbcfForJob,
  missingProfileDetails,
  ownRegistrationNumber,
} from "./credentials.ts";
import { LEGAL_REQUIREMENTS } from "./legal-requirements.ts";

describe("Credential categories", () => {
  it("requires ABN, trade licence, public liability, and HBCF for building work", () => {
    const labels = credentialsForTrades(["building"]).map((item) => item.label);
    assert.ok(labels.includes("ABN or business registration"));
    assert.ok(labels.includes("Trade or building licence number"));
    assert.ok(labels.includes("Public and products liability"));
    assert.ok(labels.includes("HBCF provider"));
    assert.ok(labels.includes("White card number"));
  });

  it("requires practising certificate and indemnity cover for legal services", () => {
    const labels = credentialsForTrades(["legal-services"]).map((item) => item.label);
    assert.ok(labels.includes("Practising certificate number"));
    assert.ok(labels.includes("Professional indemnity insurer and policy number"));
  });

  it("requires TPB, AFSL, and credit licence numbers for regulated finance and tax work", () => {
    assert.ok(credentialsForTrades(["accounting"]).some((item) => item.label === "Tax Practitioners Board registration number"));
    assert.ok(credentialsForTrades(["insurance-broking"]).some((item) => item.label === "AFSL, authorised representative, or local insurance licence number"));
    assert.ok(credentialsForTrades(["insurer"]).some((item) => item.label === "AFSL, authorised representative, or local insurance licence number"));
    assert.ok(credentialsForTrades(["lending"]).some((item) => item.label === "Credit licence, credit representative, or local finance licence number"));
  });

  it("requires RTO or training provider numbers and trainer credentials", () => {
    const labels = credentialsForTrades(["workplace-training"]).map((item) => item.label);
    assert.ok(labels.includes("RTO or training provider number"));
    assert.ok(labels.includes("Trainer and assessor credential and certificate number"));
    assert.ok(labels.includes("Training scope or units delivered"));
    assert.equal(
      credentialsForTrades(["workplace-training"]).find((item) => item.field === "rtoNumber")?.required,
      true,
    );
    assert.equal(credentialsForTrades(["tutoring"]).find((item) => item.field === "rtoNumber")?.required, false);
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
    assert.ok(missing.includes("HBCF provider"));
    assert.equal(missing.includes("HBCF policy number"), false);
    assert.ok(missing.includes("White card number"));
  });

  it("covers every listed trade and profession with a legal requirement summary", () => {
    for (const trade of TRADES) {
      assert.ok(
        LEGAL_REQUIREMENTS.some((item) => item.slug === trade.slug),
        `Missing legal requirements for ${trade.slug}`,
      );
    }
  });

  it("requires HBCF checks for residential building jobs over $20,000", () => {
    assert.equal(jobNeedsHbcf("building", 15000, 25000), true);
    assert.equal(jobNeedsHbcf("building", 5000, 12000), false);
    assert.equal(jobNeedsHbcf("nursing", null, 40000), false);
    assert.equal(jobNeedsHbcf("landscaping-pools", 8000, 12000, 25000), true);
    assert.equal(jobNeedsHbcf("building", 15000, 25000, null, { country: "Australia", region: "Sydney" }), true);
    assert.equal(jobNeedsHbcf("building", 15000, 25000, null, { country: "United Kingdom", region: "London" }), false);
    assert.equal(
      jobNeedsHbcf("building", 15000, 25000, null, { country: "Australia", region: "Sydney", propertyKind: "residential" }),
      true,
    );
    assert.equal(
      jobNeedsHbcf("building", 15000, 25000, null, { country: "Australia", region: "Sydney", propertyKind: "commercial" }),
      false,
    );
    assert.deepEqual(missingHbcfForJob("landscaping-pools", 8000, 12000, 25000, { hbcfProvider: "icare" }), [
      "HBCF policy number",
    ]);
    assert.deepEqual(
      missingHbcfForJob("landscaping-pools", 8000, 12000, 15000, { hbcfProvider: "icare" }),
      [],
    );
    assert.deepEqual(
      missingHbcfForJob("landscaping-pools", 25000, 40000, 32000, { hbcfProvider: "N/A", hbcfPolicy: "N/A" }),
      [],
    );
  });

  it("asks a tradie only for the details the trade needs", () => {
    const missing = missingProfileDetails(["plumbing"], {});
    assert.deepEqual(missing, [
      "Legal name",
      "ABN or business registration",
      "Trade or building licence number",
      "Public and products liability",
      "White card number",
      "Workers compensation insurer and policy number",
      "Website",
    ]);
    const plumber = {
      legalName: "Sample Plumber",
      abn: "72 702 459 256",
      licenceNumber: "123456C",
      publicLiabilityInsurer: "Sample Insurer",
      publicLiabilityPolicy: "PL-1",
      whiteCardNumber: "WC-1",
      workersCompInsurer: "N/A",
      workersCompPolicy: "N/A",
      websiteUrl: "N/A",
    };
    assert.deepEqual(missingProfileDetails(["plumbing"], plumber), []);
    assert.deepEqual(missingProfileDetails(["plumbing"], { ...plumber, licenceNumber: "", publicLiabilityPolicy: "" }), [
      "Trade or building licence number",
      "Public and products liability",
    ]);
  });

  it("keeps home building cover and health registration required where they apply", () => {
    const builder = missingProfileDetails(["building"], {});
    assert.ok(builder.includes("HBCF provider"));
    assert.ok(builder.includes("HBCF policy number"));
    const doctor = missingProfileDetails(["medicine"], {});
    assert.ok(doctor.includes("Medical registration body and registration number"));
    assert.ok(doctor.includes("Medicare provider number"));
    assert.ok(doctor.includes("Professional indemnity insurer and policy number"));
    assert.equal(doctor.includes("White card number"), false);
  });

  it("accepts N/A when a credential does not apply to the provider", () => {
    const missing = missingCredentialLabels(["building"], {
      legalName: "Sample Builder",
      abn: "N/A",
      licenceNumber: "N/A",
      publicLiabilityInsurer: "N/A",
      publicLiabilityPolicy: "N/A",
      hbcfProvider: "N/A",
      whiteCardNumber: "N/A",
      workersCompInsurer: "N/A",
      workersCompPolicy: "N/A",
    });
    assert.deepEqual(missing, []);
  });
});

describe("Saved credentials", () => {
  it("counts only real details as supplied", () => {
    assert.equal(credentialSupplied(null, undefined, " ", "N/A"), false);
    assert.equal(credentialSupplied("N/A", null, "2027-06-30"), true);
  });

  it("keeps a typed registration number but not one copied from another licence", () => {
    assert.equal(ownRegistrationNumber({ registration_number: "ENG-1", tpb_registration_number: "TPB-1" }), "ENG-1");
    assert.equal(ownRegistrationNumber({ registration_number: "PC-1", practising_certificate_number: "PC-1" }), "");
    assert.equal(ownRegistrationNumber({ registration_number: "N/A", afsl_number: "N/A" }), "N/A");
    assert.equal(ownRegistrationNumber(null), "");
    const shared = { registration_number: "12345", practising_certificate_number: "67890", tpb_registration_number: "12345" };
    assert.equal(ownRegistrationNumber(shared), "12345");
    assert.equal(ownRegistrationNumber({ ...shared, practising_certificate_number: "12345" }, true), "12345");
  });
});
