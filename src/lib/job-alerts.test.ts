import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MARKETS } from "./constants.ts";
import {
  jobMatchesWorkArea,
  normalizeJobAlertChannel,
  normalizeJobAlertEmail,
  normalizeJobAlertRadius,
  resolveJobAlertPreference,
} from "./job-alerts.ts";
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

  it("knows where every named market is, so nearby markets match", () => {
    const unplaced = MARKETS.map((market) => market.region).filter(
      (region) => !/^(Wider |Remote$|Cross-Border$|International$|Worldwide$)/.test(region) && !coordsForPlace(region),
    );
    assert.deepEqual(unplaced, []);
    const near = (radiusKm: number) =>
      jobMatchesWorkArea({ jobRegion: "Edinburgh", serviceRegions: ["Glasgow"], radiusKm });
    assert.equal(near(100), true);
    assert.equal(near(25), false);
  });

  it("does not match a city of the same name in another country", () => {
    const match = (jobCountry: string, serviceCountries: Record<string, string>, jobWorkMode = "onsite") =>
      jobMatchesWorkArea({
        jobRegion: "Belfast",
        jobCountry,
        jobWorkMode,
        serviceRegions: Object.keys(serviceCountries),
        serviceCountries,
        radiusKm: 250,
      });
    assert.equal(match("United States", { Glasgow: "United Kingdom" }), false);
    assert.equal(match("United States", { Belfast: "United Kingdom" }), false);
    assert.equal(match("United States", { Belfast: "United States" }), true);
    assert.equal(match("United Kingdom", { Glasgow: "United Kingdom" }), true);
    assert.equal(match("United States", { Belfast: "United Kingdom" }, "remote"), false);
    assert.equal(match("United States", { Belfast: "United States" }, "remote"), true);
    assert.equal(match("United States", { Worldwide: "Worldwide" }, "remote"), true);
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
    assert.equal(normalizeJobAlertEmail(undefined), true);
    assert.equal(normalizeJobAlertEmail(false), false);
    assert.equal(normalizeJobAlertEmail("off"), false);
    assert.deepEqual(resolveJobAlertPreference("off", true), { channel: "off", email: false });
    assert.deepEqual(resolveJobAlertPreference("sms", true), { channel: "both", email: true });
    assert.deepEqual(resolveJobAlertPreference("sms", false), { channel: "sms", email: false });
    assert.deepEqual(resolveJobAlertPreference("email", false), { channel: "off", email: false });
  });
});
