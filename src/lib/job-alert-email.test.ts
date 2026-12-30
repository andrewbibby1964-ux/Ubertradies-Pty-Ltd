import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { customerFirstName } from "./customer-name.ts";
import { escapeHtml } from "./html.ts";
import {
  channelAfterEmailUnsubscribe,
  isJobAlertUnsubscribeToken,
  jobAlertEmailCopy,
  jobAlertEmailEnabled,
} from "./job-alert-email.ts";
import { providerMatchesJobAlert } from "./job-alerts.ts";

const alerts = readFileSync(new URL("./job-alerts.ts", import.meta.url), "utf8");
const jobsApi = readFileSync(new URL("../app/api/jobs/route.ts", import.meta.url), "utf8");
const unsubApi = readFileSync(new URL("../app/api/job-alerts/unsubscribe/route.ts", import.meta.url), "utf8");

const TOKEN = "a".repeat(48);

describe("Matched job alert emails", () => {
  it("matches trade and work area together", () => {
    assert.equal(
      providerMatchesJobAlert({
        jobTrade: "plumbing",
        trades: ["plumbing"],
        jobRegion: "Sydney",
        serviceRegions: ["Sydney"],
        radiusKm: 25,
      }),
      true,
    );
    assert.equal(
      providerMatchesJobAlert({
        jobTrade: "electrical",
        trades: ["plumbing"],
        jobRegion: "Sydney",
        serviceRegions: ["Sydney"],
        radiusKm: 25,
      }),
      false,
    );
    assert.equal(
      providerMatchesJobAlert({
        jobTrade: "plumbing",
        trades: ["plumbing"],
        jobRegion: "Perth",
        serviceRegions: ["Sydney"],
        radiusKm: 250,
      }),
      false,
    );
  });

  it("uses the customer first name only and hides contact details", () => {
    assert.equal(customerFirstName("Jane Citizen"), "Jane");
    const copy = jobAlertEmailCopy({
      job: {
        id: "11111111-1111-4111-8111-111111111111",
        title: "Leaking tap",
        description: "Please call 0412 345 678 or email jane@example.com about the kitchen tap.",
        suburb: "Parramatta",
        region: "Sydney",
        urgency: "this_week",
        quote_include: ["availability", "price", "fees"],
      },
      customerName: "Jane Citizen",
      unsubscribeToken: TOKEN,
    });
    assert.match(copy.text, /Customer: Jane/);
    assert.doesNotMatch(copy.text, /Citizen/);
    assert.doesNotMatch(copy.text, /0412 345 678/);
    assert.doesNotMatch(copy.text, /jane@example.com/);
    assert.match(copy.text, /Parramatta, Sydney/);
    assert.match(copy.text, /Please include in your quote/);
    assert.match(copy.text, /Availability or start date/);
    assert.match(copy.text, /\/jobs\/11111111-1111-4111-8111-111111111111/);
    assert.match(copy.text, /\/tradie\/profile#job-alerts/);
    assert.match(copy.headers["List-Unsubscribe"] ?? "", /\/api\/job-alerts\/unsubscribe\?token=/);
    assert.equal(copy.headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
  });

  it("escapes user content in the HTML email", () => {
    const copy = jobAlertEmailCopy({
      job: {
        id: "11111111-1111-4111-8111-111111111111",
        title: `<script>alert(1)</script>Fence`,
        description: `Need a fence <img src=x onerror=alert(1)> around the yard please.`,
        suburb: `West "End"`,
        region: "Sydney",
        urgency: "flexible",
        quote_include: ["price"],
      },
      customerName: `<b>Sam</b> Lee`,
      unsubscribeToken: TOKEN,
    });
    assert.equal(escapeHtml(`A&B <script> "x"`), "A&amp;B &lt;script&gt; &quot;x&quot;");
    assert.doesNotMatch(copy.html, /<script>/);
    assert.doesNotMatch(copy.html, /<img /);
    assert.match(copy.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;Fence/);
    assert.match(copy.html, /Open this job to quote/);
    assert.equal((copy.html.match(/Open this job to quote/g) ?? []).length, 1);
  });

  it("honours email opt-out, unsubscribe tokens, demo jobs, and volume caps", () => {
    assert.equal(jobAlertEmailEnabled("email", true), true);
    assert.equal(jobAlertEmailEnabled("both", true), true);
    assert.equal(jobAlertEmailEnabled("sms", true), false);
    assert.equal(jobAlertEmailEnabled("email", false), false);
    assert.equal(channelAfterEmailUnsubscribe("both"), "sms");
    assert.equal(channelAfterEmailUnsubscribe("email"), "off");
    assert.equal(isJobAlertUnsubscribeToken(TOKEN), true);
    assert.equal(isJobAlertUnsubscribeToken("short"), false);
    assert.match(alerts, /if \(job\.is_sample\) return 0/);
    assert.match(alerts, /customer\.is_demo/);
    assert.match(alerts, /JOB_ALERT_EMAIL_PER_JOB/);
    assert.match(alerts, /JOB_ALERT_EMAIL_PER_DAY/);
    assert.match(alerts, /job_alert_email/);
    assert.match(jobsApi, /notifyMatchingProviders\(job\)/);
    assert.match(unsubApi, /unsubscribeJobAlertEmails/);
    assert.match(unsubApi, /rateLimit\(`job-alert-unsub:/);
  });
});
