import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { allowedCheckoutHost, appOrigin } from "./stripe.ts";
import { escapeXml, tradieBadgeSvg } from "./tradie-badge.ts";
import { serializeJsonLd } from "./json-ld.ts";
import { cleanBusinessName } from "./validate.ts";
import { toPublicJob } from "./public-jobs.ts";
import type { Job } from "./types.ts";

const queries = readFileSync(new URL("./queries.ts", import.meta.url), "utf8");
const ledger = readFileSync(new URL("./credit-ledger.ts", import.meta.url), "utf8");
const alerts = readFileSync(new URL("./job-alerts.ts", import.meta.url), "utf8");
const customerDelivery = readFileSync(new URL("./customer-delivery.ts", import.meta.url), "utf8");
const jobsApi = readFileSync(new URL("../app/api/jobs/route.ts", import.meta.url), "utf8");
const subscriptionLib = readFileSync(new URL("./subscriptions.ts", import.meta.url), "utf8");
const reviewsApi = readFileSync(new URL("../app/api/jobs/[id]/reviews/route.ts", import.meta.url), "utf8");
const acceptApi = readFileSync(new URL("../app/api/jobs/[id]/accept/route.ts", import.meta.url), "utf8");
const jobStatusApi = readFileSync(new URL("../app/api/jobs/[id]/route.ts", import.meta.url), "utf8");
const jsonLd = readFileSync(new URL("../components/JsonLd.tsx", import.meta.url), "utf8");
const referrals = readFileSync(new URL("./invite-referrals.ts", import.meta.url), "utf8");
const migration = readFileSync(new URL("../../migrations/047_marketplace_improvements.sql", import.meta.url), "utf8");
const messages = readFileSync(new URL("./job-messages.ts", import.meta.url), "utf8");
const openJob = readFileSync(new URL("../app/api/jobs/open/[id]/route.ts", import.meta.url), "utf8");

describe("Security review regressions", () => {
  it("escapes provider business names in public badge markup", () => {
    assert.equal(escapeXml(`A&B <script> "x"`), "A&amp;B &lt;script&gt; &quot;x&quot;");
    assert.doesNotMatch(tradieBadgeSvg(`"><script>alert(1)</script>`), /<script>/);
    assert.equal(cleanBusinessName(`<script>alert(1)</script>Harbour`), "alert(1) Harbour");
    assert.equal(serializeJsonLd({ name: "</script><script>alert(1)</script>" }).includes("<"), false);
    assert.match(jsonLd, /serializeJsonLd/);
  });

  it("keeps demo reviews and quote acceptance off live provider stats", () => {
    assert.match(reviewsApi, /Demo and sample jobs cannot leave public reviews/);
    assert.match(reviewsApi, /u\.is_demo = false/);
    assert.match(acceptApi, /Demo accounts cannot accept quotes on live jobs/);
    assert.match(queries, /j\.is_sample = false/);
    assert.match(queries, /LIVE_RATING_AVG/);
    assert.match(queries, /pr.published_at is not null/);
    assert.match(reviewsApi, /rateLimit\(`review-submit:/);
  });

  it("caps paid job-alert SMS and requires a verified customer phone", () => {
    assert.match(alerts, /JOB_ALERT_SMS_PER_JOB/);
    assert.match(alerts, /JOB_ALERT_SMS_PER_DAY/);
    assert.match(alerts, /JOB_ALERT_SMS_PER_CUSTOMER_DAY/);
    assert.match(alerts, /JOB_ALERT_SMS_PER_IP_DAY/);
    assert.match(alerts, /Compliance Checked/);
    assert.match(alerts, /customerMayTriggerSms/);
    assert.match(alerts, /customerIsVerified/);
    assert.match(alerts, /if \(!customerIsVerified\(customer\)\) return \{ email: false, sms: false/);
    assert.match(alerts, /email_verified_at/);
    assert.match(alerts, /customer_deliveries where user_id = \$3/);
    assert.match(alerts, /customer_deliveries where channel = 'sms'/);
    assert.match(alerts, /JOB_ALERT_EMAIL_PER_JOB/);
    assert.match(alerts, /job\.is_sample/);
    assert.match(customerDelivery, /customerIsVerified/);
    assert.match(customerDelivery, /customerSmsAllowed/);
    assert.match(customerDelivery, /event === "job_posted"/);
    assert.match(customerDelivery, /JOB_ALERT_SMS_PER_CUSTOMER_DAY/);
    assert.match(customerDelivery, /JOB_ALERT_SMS_PER_IP_DAY/);
    assert.match(jobsApi, /job-post-ip:/);
    assert.match(jobsApi, /job-post-day:/);
    assert.match(jobsApi, /job-post-ip-day:/);
  });

  it("applies lower plan trade and area limits after a portal downgrade", () => {
    assert.match(queries, /coveredTradeSql/);
    assert.match(queries, /coveredRegionSql/);
    assert.match(subscriptionLib, /clampListingToPlan/);
    assert.match(subscriptionLib, /nextGranted = Math.max\(0, granted - excess\)/);
    assert.match(subscriptionLib, /planIdFromStripePrice\(subscription\)/);
    assert.doesNotMatch(subscriptionLib, /pricedPlan \?\? existing\?\.plan_id \?\? planIdFromStripeSubscription/);
  });

  it("awards tradie referral credits only once after verification", () => {
    assert.match(referrals, /isValidAbn/);
    assert.match(referrals, /signup_ip/);
    assert.match(referrals, /signup_device/);
    assert.match(referrals, /completion_confirmed_at/);
    assert.match(referrals, /on conflict \(referred_user_id\) do nothing/);
    assert.match(migration, /unique \(referred_user_id\)/);
    assert.match(jobStatusApi, /confirmJobCompletion/);
    assert.match(jobStatusApi, /The customer must confirm that this job is complete/);
    assert.match(jobStatusApi, /confirm this job is complete/);
    assert.match(
      readFileSync(new URL("./review-store.ts", import.meta.url), "utf8"),
      /completion_confirmed_at is not null or j.completion_auto_at is not null/,
    );
    assert.match(
      readFileSync(new URL("../components/TrustBadges.tsx", import.meta.url), "utf8"),
      /state.abnFormatChecked && state.operatorReviewed \? t\("badgeAbnChecked"\)/,
    );
    assert.match(
      readFileSync(new URL("./job-completion.ts", import.meta.url), "utf8"),
      /completion_requested_by = \$2,\s+completion_disputed_at = null,\s+updated_at = now\(\)/,
    );
    assert.match(acceptApi, /Linked accounts cannot book this job/);
    assert.match(reviewsApi, /customer confirms the job is completed/);
  });

  it("keeps demo customer jobs inside demo accounts", () => {
    assert.match(queries, /where j\.is_sample = true\s+and u\.is_demo = true/);
    assert.match(openJob, /jobCustomerIsDemo/);
  });

  it("expires legacy monthly lead packs after 31 days", () => {
    assert.match(queries, /monthly-lite[\s\S]*interval '31 days'/);
    assert.match(alerts, /monthly-lite[\s\S]*interval '31 days'/);
    assert.doesNotMatch(queries, /monthly-lite[\s\S]*interval '12 months'/);
    assert.doesNotMatch(alerts, /monthly-lite[\s\S]*interval '12 months'/);
    assert.match(ledger, /pack_id <> all\(\$2::text\[\]\)[\s\S]*interval '31 days'/);
  });

  it("keeps job posting free and rate-limits repeat posts", () => {
    assert.match(jobsApi, /jobPostCredits/);
    assert.match(jobsApi, /rateLimit\(`job-post:\$\{user\.id\}`, 8/);
    assert.match(jobsApi, /TOO_MANY_REQUESTS/);
  });

  it("rejects attacker-controlled checkout hosts", () => {
    assert.equal(allowedCheckoutHost("ubertradies.site"), true);
    assert.equal(allowedCheckoutHost("ubertradies-git-cursor-marketplace-94a1b9-ubertradies-ecd38f1d.vercel.app"), true);
    assert.equal(allowedCheckoutHost("evil.example"), false);
    assert.equal(allowedCheckoutHost("evil.vercel.app"), false);
    assert.equal(allowedCheckoutHost("ubertradies.site.evil.example"), false);
    assert.equal(allowedCheckoutHost("attacker-ubertradies-ecd38f1d.vercel.app"), false);
    const request = new Request("https://ubertradies.site/api/credits/checkout", {
      headers: { "x-forwarded-host": "evil.example", "x-forwarded-proto": "https" },
    });
    assert.equal(appOrigin(request).includes("evil.example"), false);
  });

  it("stops unsuccessful bidders keeping a booked job", () => {
    assert.match(queries, /job\.booked_quote_id === quote\.id/);
    assert.match(messages, /winner\?\.user_id === input\.viewerId/);
  });

  it("keeps customer suburbs off public job listings and private suburb search", () => {
    const job = {
      title: "Leaking tap",
      suburb: "Westlands",
      region: "Nairobi",
      description: "Tap leak",
    } as Job;
    assert.equal(toPublicJob(job).suburb, "");
    assert.doesNotMatch(queries, /suburb_user\.suburb ilike/);
  });
});
