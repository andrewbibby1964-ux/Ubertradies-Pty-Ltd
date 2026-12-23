import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { jobAlertProviderStatus, jobMatchesWorkArea, normalizeJobAlertChannel, normalizeJobAlertRadius } from "./job-alerts.ts";
import { distanceKm, coordsForPlace } from "./region-coords.ts";

describe("Job area alerts", () => {
  it("matches a job in the same named work area", () => {
    assert.equal(
      jobMatchesWorkArea({
        jobRegion: "Sydney",
        serviceRegions: ["Sydney"],
        radiusKm: 25,
      }),
      true,
    );
  });

  it("matches a Nairobi job in the same work area", () => {
    assert.ok(coordsForPlace("Nairobi"));
    assert.equal(
      jobMatchesWorkArea({
        jobRegion: "Nairobi",
        jobSuburb: "Westlands",
        jobCountry: "Kenya",
        serviceRegions: ["Nairobi"],
        radiusKm: 25,
      }),
      true,
    );
  });

  it("matches a nearby job inside the chosen radius", () => {
    const sydney = coordsForPlace("Sydney");
    const centralCoast = coordsForPlace("Central Coast");
    assert.ok(sydney && centralCoast);
    assert.ok(distanceKm(sydney, centralCoast) < 80);
    assert.equal(
      jobMatchesWorkArea({
        jobRegion: "Central Coast",
        serviceRegions: ["Sydney"],
        radiusKm: 100,
      }),
      true,
    );
    assert.equal(
      jobMatchesWorkArea({
        jobRegion: "Central Coast",
        serviceRegions: ["Sydney"],
        radiusKm: 25,
      }),
      false,
    );
  });

  it("does not match a distant city outside the radius", () => {
    assert.equal(
      jobMatchesWorkArea({
        jobRegion: "Perth",
        serviceRegions: ["Sydney"],
        radiusKm: 250,
      }),
      false,
    );
  });

  it("matches remote jobs only when the provider works that way", () => {
    assert.equal(
      jobMatchesWorkArea({
        jobRegion: "Remote",
        jobWorkMode: "remote",
        serviceRegions: ["Remote"],
        radiusKm: 25,
      }),
      true,
    );
    assert.equal(
      jobMatchesWorkArea({
        jobRegion: "Remote",
        jobWorkMode: "remote",
        serviceRegions: ["Sydney"],
        radiusKm: 25,
      }),
      false,
    );
  });

  it("normalises alert channel and radius", () => {
    assert.equal(normalizeJobAlertChannel("sms"), "sms");
    assert.equal(normalizeJobAlertChannel("fax"), "email");
    assert.equal(normalizeJobAlertRadius(50), 50);
    assert.equal(normalizeJobAlertRadius(2), 5);
    assert.equal(normalizeJobAlertRadius(900), 250);
  });

  it("reports queued alerts when email or SMS providers are missing", () => {
    const previousEmail = process.env.RESEND_API_KEY;
    const previousSms = process.env.INFOBIP_API_KEY;
    const previousBase = process.env.INFOBIP_BASE_URL;
    delete process.env.RESEND_API_KEY;
    delete process.env.INFOBIP_API_KEY;
    delete process.env.INFOBIP_BASE_URL;
    assert.deepEqual(jobAlertProviderStatus(), { email: "queued", sms: "queued" });
    process.env.RESEND_API_KEY = "test-email-key";
    process.env.INFOBIP_API_KEY = "test-sms-key";
    process.env.INFOBIP_BASE_URL = "https://example.infobip.test";
    assert.deepEqual(jobAlertProviderStatus(), { email: "connected", sms: "connected" });
    if (previousEmail === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousEmail;
    if (previousSms === undefined) delete process.env.INFOBIP_API_KEY;
    else process.env.INFOBIP_API_KEY = previousSms;
    if (previousBase === undefined) delete process.env.INFOBIP_BASE_URL;
    else process.env.INFOBIP_BASE_URL = previousBase;
  });
});
