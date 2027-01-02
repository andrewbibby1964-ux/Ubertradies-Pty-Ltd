import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { before, describe, it } from "node:test";
import { allowedCheckoutHost, appOrigin } from "./stripe.ts";
import { escapeXml, tradieBadgeSvg } from "./tradie-badge.ts";
import { serializeJsonLd } from "./json-ld.ts";
import { cleanBusinessName } from "./validate.ts";
import { sql } from "./db.ts";
import { attachReferralOnSignup, maybeAwardTradieReferral } from "./invite-referrals.ts";
import { getCreditBalance } from "./credit-ledger.ts";
import { randomUUID } from "node:crypto";
import { isValidAbn } from "./legal-identity.ts";
import { notifyCustomer } from "./customer-delivery.ts";
import { toMemberJob, toProviderJob, toPublicJob } from "./public-jobs.ts";
import { getClientProfileFor, getJob, listOpenJobs } from "./queries.ts";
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
    assert.match(alerts, /email_verified_at/);
    assert.match(alerts, /customer_deliveries where user_id = \$3/);
    assert.match(alerts, /customer_deliveries where channel = 'sms'/);
    assert.match(alerts, /JOB_ALERT_EMAIL_PER_JOB/);
    assert.match(alerts, /job\.is_sample/);
    assert.match(customerDelivery, /phone_verified_at/);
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
    assert.match(referrals, /cp.status = 'paid'/);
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
      /completion_requested_by = coalesce\(completion_requested_by, \$2\),\s+updated_at = now\(\)/,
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
    assert.match(jobsApi, /Too many job posts/);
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

describe("Security review regressions against the real schema", () => {
  const customer = "00000000-0000-4000-8000-00000000c001";
  const provider = "00000000-0000-4000-8000-00000000c002";
  const job = "00000000-0000-4000-8000-00000000c003";
  let profile = "";

  before(async () => {
    // An in-memory database with every migration applied, the way a fresh install builds it.
    (process.env as Record<string, string>).NODE_ENV = "production";
    await sql(
      `insert into users (id, email, password_hash, name, role, phone, bio, website_url, email_verified_at)
       values ($1, 'customer@example.com', 'x', 'Dana Example', 'customer', '0412345678', 'Call 0412 345 678', 'https://example.com', now()),
              ($2, 'provider@example.com', 'x', 'Pat Provider', 'tradie', '0487654321', '', null, now())`,
      [customer, provider],
    );
    const rows = await sql<{ id: string }>(
      `insert into tradie_profiles (user_id, business_name) values ($1, 'Harbour Plumbing') returning id`,
      [provider],
    );
    profile = rows[0]!.id;
    await sql(`insert into tradie_trades (tradie_id, trade_slug) values ($1, 'plumbing')`, [profile]);
    await sql(`insert into tradie_service_areas (tradie_id, region) values ($1, 'Sydney')`, [profile]);
    await sql(
      `insert into jobs (id, customer_id, title, trade_slug, suburb, region, country, description, posted_ip, created_at)
       values ($1, $2, 'Leaking tap, call 0412 345 678', 'plumbing', 'Ryde', 'Sydney', 'Australia', 'Email customer@example.com', '203.0.113.9', now() - interval '1 day')`,
      [job, customer],
    );
  });

  it("keeps the customer's network address and typed contact details out of job discovery", async () => {
    const [found] = await listOpenJobs({ matchingTradieId: profile, holdsLeadCreditPack: false });
    assert.equal(found?.posted_ip, "203.0.113.9");
    const shown = JSON.stringify(toProviderJob(found!, false));
    assert.doesNotMatch(shown, /203\.0\.113\.9|posted_ip|0412 345 678|customer@example\.com|Dana Example/);
    const full = (await getJob(job))!;
    assert.doesNotMatch(JSON.stringify(toProviderJob(full, true)), /posted_ip/);
    assert.equal(toProviderJob(full, true).customer_email, "customer@example.com");
    assert.doesNotMatch(JSON.stringify(toMemberJob(full)), /posted_ip/);
  });

  it("never returns a raw job row from the job routes", () => {
    const moreQuotes = readFileSync(new URL("../app/api/jobs/[id]/more-quotes/route.ts", import.meta.url), "utf8");
    assert.doesNotMatch(jobStatusApi, /jsonOk\(\{ job: updated \}\)/);
    assert.match(jobStatusApi, /tradieView \? toProviderJob\(job, contactUnlocked\) : toMemberJob\(job\)/);
    assert.match(jobsApi, /\.\.\.toProviderJob\(job, false\)/);
    assert.match(moreQuotes, /toMemberJob\(result\.job\)/);
  });

  it("leaves a street address typed as the city off the public board", () => {
    const at = (region: string) => toPublicJob({ title: "", description: "", region, country: "Kenya" } as Job).region;
    assert.equal(at("12 Example Street"), "");
    assert.equal(at("Kisumu"), "Kisumu");
    assert.equal(at("Nairobi"), "Nairobi");
  });

  it("shows a client's full name and website only after a lead is unlocked", async () => {
    const viewer = { id: provider, role: "tradie", tradieProfileId: profile };
    const locked = await getClientProfileFor(customer, viewer);
    assert.equal(locked?.name, "Dana");
    assert.equal(locked?.website_url, null);
    assert.equal(locked?.contact_locked, true);
    assert.doesNotMatch(locked?.bio ?? "", /0412/);
    assert.equal((await getClientProfileFor(customer, { id: customer, role: "customer" }))?.name, "Dana Example");
    await sql(`insert into lead_unlocks (job_id, user_id) values ($1, $2)`, [job, provider]);
    const open = await getClientProfileFor(customer, viewer);
    assert.equal(open?.name, "Dana Example");
    assert.equal(open?.website_url, "https://example.com");
  });

  it("does not text a number that only an email-verified customer typed in", async () => {
    const row = (await getJob(job))!;
    const notify = (phone: string) =>
      notifyCustomer({ job: row, userId: customer, email: "customer@example.com", phone, channel: "sms", event: "status_updated" });
    const unconfirmed = await notify("0412345678");
    assert.deepEqual(unconfirmed.deliveries.map((d) => [d.channel, d.status === "skipped"]), [["sms", true], ["email", false]]);
    await sql(`update users set phone_verified_at = now() where id = $1`, [customer]);
    assert.deepEqual((await notify("0412 345 678")).deliveries.map((d) => d.channel), ["sms"]);
    assert.equal((await notify("0499 999 999")).deliveries[0]?.status, "skipped");
  });
});

describe("Referral reward eligibility against the real schema", () => {
  let nextAbn = 11000000000;
  function businessAbn() {
    while (!isValidAbn(String(++nextAbn))) { /* Find a fresh checksum-valid test ABN. */ }
    return String(nextAbn);
  }

  async function provider(abn: string = businessAbn(), referrer?: string) {
    const id = randomUUID();
    await sql(
      `insert into users (id, email, password_hash, name, role, referred_by_user_id, email_verified_at, referral_code)
       values ($1, $2, 'x', 'Referral Provider', 'tradie', $3, now(), $4)`,
      [id, `${id}@gmail.com`, referrer ?? null, id.replaceAll("-", "").slice(0, 12).toUpperCase()],
    );
    const [profile] = await sql<{ id: string }>(
      `insert into tradie_profiles (user_id, business_name, abn, listing_status)
       values ($1, 'Referral Business', $2, 'active') returning id`, [id, abn],
    );
    await sql(`insert into tradie_trades (tradie_id, trade_slug) values ($1, 'plumbing')`, [profile.id]);
    await sql(`insert into tradie_service_areas (tradie_id, region) values ($1, 'Sydney')`, [profile.id]);
    return { id, profile: profile.id };
  }

  async function paid(id: string) {
    await sql(
      `insert into credit_purchases (user_id, pack_id, credits, amount_cents, currency, status,
         stripe_session_id, stripe_payment_intent, paid_at)
       values ($1, 'quotes5', 10, 4000, 'aud', 'paid', $2, $3, now())`,
      [id, `cs_${randomUUID()}`, `pi_${randomUUID()}`],
    );
  }

  async function approve(id: string) {
    // Simulate the operator-only Compliance Checked save, not a provider edit.
    await sql(`update tradie_profiles set verification_status = 'Compliance Checked',
      referral_verified_abn = regexp_replace(abn, '\\D', '', 'g') where user_id = $1`, [id]);
  }

  async function eligiblePair() {
    const referrer = await provider();
    const referred = await provider(businessAbn(), referrer.id);
    await approve(referrer.id);
    await approve(referred.id);
    await paid(referred.id);
    return { referrer, referred };
  }

  it("does not mint credits when distinct unverified emails register through an invite", async () => {
    const referrer = await provider("51824753556");
    const [row] = await sql<{ referral_code: string }>(`select referral_code from users where id = $1`, [referrer.id]);
    for (let i = 0; i < 10; i++) {
      const referred = await provider("53004085616");
      await sql(`update users set email_verified_at = null where id = $1`, [referred.id]);
      await attachReferralOnSignup({ referredUserId: referred.id, referredEmail: `${referred.id}@gmail.com`,
        referredRole: "tradie", code: row.referral_code });
      assert.equal(await maybeAwardTradieReferral(referred.id), false);
    }
    assert.equal(await getCreditBalance(referrer.id), 0);
  });

  it("rejects a paid but unverified business", async () => {
    const referrer = await provider("51824753556");
    const referred = await provider("53004085616", referrer.id);
    await paid(referred.id);
    assert.equal(await maybeAwardTradieReferral(referred.id), false);
    assert.equal(await getCreditBalance(referrer.id), 0);
  });

  it("requires a confirmed purchase even for an operator-reviewed active listing", async () => {
    const { referrer, referred } = await eligiblePair();
    for (const status of ["pending", "failed", "cancelled"]) {
      await sql(`update credit_purchases set status = $2 where user_id = $1`, [referred.id, status]);
      assert.equal(await maybeAwardTradieReferral(referred.id), false);
    }
    await sql(`update credit_purchases set status = 'paid', stripe_payment_intent = null where user_id = $1`, [referred.id]);
    assert.equal(await maybeAwardTradieReferral(referred.id), false);
    assert.equal(await getCreditBalance(referrer.id), 0);
  });

  it("does not reward a completed job without a paid credit purchase", async () => {
    const { referrer, referred } = await eligiblePair();
    await sql(`delete from credit_purchases where user_id = $1`, [referred.id]);
    const customer = randomUUID();
    await sql(`insert into users (id, email, password_hash, name, role)
      values ($1, $2, 'x', 'Referral Customer', 'customer')`, [customer, `${customer}@gmail.com`]);
    const [job] = await sql<{ id: string }>(`insert into jobs
      (customer_id, title, trade_slug, suburb, region, description, status, completion_confirmed_at)
      values ($1, 'Completed referral job', 'plumbing', 'Ryde', 'Sydney', 'Completed job', 'Completed', now()) returning id`, [customer]);
    const [quote] = await sql<{ id: string }>(`insert into quotes (job_id, tradie_id, price, timeframe, status)
      values ($1, $2, 100, 'Today', 'accepted') returning id`, [job.id, referred.profile]);
    await sql(`update jobs set booked_quote_id = $2 where id = $1`, [job.id, quote.id]);
    assert.equal(await maybeAwardTradieReferral(referred.id), false);
    assert.equal(await getCreditBalance(referrer.id), 0);
  });

  it("requires verified emails from both parties", async () => {
    const { referrer, referred } = await eligiblePair();
    for (const id of [referrer.id, referred.id]) {
      await sql(`update users set email_verified_at = null where id = $1`, [id]);
      assert.equal(await maybeAwardTradieReferral(referred.id), false);
      await sql(`update users set email_verified_at = now() where id = $1`, [id]);
    }
  });

  it("awards exactly once and writes one spendable ledger entry", async () => {
    const { referrer, referred } = await eligiblePair();
    assert.equal(await maybeAwardTradieReferral(referred.id), true);
    assert.equal(await maybeAwardTradieReferral(referred.id), false);
    assert.equal(await getCreditBalance(referrer.id), 10);
    const awards = await sql<{ trigger_reason: string }>(`select trigger_reason from referral_awards where referred_user_id = $1`, [referred.id]);
    assert.deepEqual(awards.map((row) => row.trigger_reason), ["reviewed_business_and_paid_purchase"]);
  });

  it("blocks the same business under different accounts or ABN formatting", async () => {
    const { referrer, referred } = await eligiblePair();
    const [identity] = await sql<{ abn: string }>(`select abn from tradie_profiles where user_id = $1`, [referrer.id]);
    await sql(`update tradie_profiles set abn = $2 where user_id = $1`, [referred.id, identity.abn.split("").join(" ")]);
    await approve(referred.id);
    assert.equal(await maybeAwardTradieReferral(referred.id), false);
  });

  it("clears approval on business, ABN, legal identity, and review-status edits", async () => {
    for (const change of ["abn = '53004085616'", "business_name = 'Different business'", "legal_name = 'Different owner'", "verification_status = 'Under Review'"]) {
      const { referred } = await eligiblePair();
      await sql(`update tradie_profiles set ${change} where user_id = $1`, [referred.id]);
      const [row] = await sql<{ referral_verified_abn: string | null }>(`select referral_verified_abn from tradie_profiles where user_id = $1`, [referred.id]);
      assert.equal(row.referral_verified_abn, null);
      assert.equal(await maybeAwardTradieReferral(referred.id), false);
    }
  });

  it("deduplicates a referred business across accounts and concurrent attempts", async () => {
    const { referrer, referred } = await eligiblePair();
    const [identity] = await sql<{ abn: string }>(`select abn from tradie_profiles where user_id = $1`, [referred.id]);
    const other = await provider(identity.abn, referrer.id);
    await approve(other.id);
    await paid(other.id);
    const results = await Promise.all([maybeAwardTradieReferral(referred.id), maybeAwardTradieReferral(other.id)]);
    assert.deepEqual(results.sort(), [false, true]);
    assert.equal(await getCreditBalance(referrer.id), 10);
  });

  it("shares the ten-award cap across referrer accounts and keeps identity snapshots after edits", async () => {
    const { referrer, referred } = await eligiblePair();
    const [identity] = await sql<{ abn: string }>(`select abn from tradie_profiles where user_id = $1`, [referrer.id]);
    for (let i = 0; i < 10; i++) {
      const past = await provider();
      await sql(`insert into referral_awards (referrer_user_id, referred_user_id, referral_code,
        credits_awarded, trigger_reason, referrer_business_abn, referred_business_abn)
        values ($1, $2, 'TESTCODE', 10, 'reviewed_business_and_paid_purchase', $3, $4)`,
        [referrer.id, past.id, identity.abn, businessAbn()]);
    }
    await sql(`update tradie_profiles set abn = $2 where user_id = $1`, [referrer.id, businessAbn()]);
    const alias = await provider(identity.abn);
    await approve(alias.id);
    await sql(`update users set referred_by_user_id = $2 where id = $1`, [referred.id, alias.id]);
    assert.equal(await maybeAwardTradieReferral(referred.id), false);
    assert.equal(await getCreditBalance(alias.id), 0);
  });

  it("does not grandfather a legacy compliance label into referral approval", async () => {
    const { referred } = await eligiblePair();
    await sql(`update tradie_profiles set referral_verified_abn = null where user_id = $1`, [referred.id]);
    assert.equal(await maybeAwardTradieReferral(referred.id), false);
  });

  it("allows only the tenth award at the cap boundary across referrer accounts", async () => {
    const { referrer, referred } = await eligiblePair();
    const [identity] = await sql<{ abn: string }>(`select abn from tradie_profiles where user_id = $1`, [referrer.id]);
    const alias = await provider(identity.abn);
    await approve(alias.id);
    const other = await provider(businessAbn(), alias.id);
    await approve(other.id);
    await paid(other.id);
    for (let i = 0; i < 9; i++) {
      const past = await provider();
      await sql(`insert into referral_awards (referrer_user_id, referred_user_id, referral_code,
        credits_awarded, trigger_reason, referrer_business_abn, referred_business_abn)
        values ($1, $2, 'TESTCODE', 10, 'reviewed_business_and_paid_purchase', $3, $4)`,
        [referrer.id, past.id, identity.abn, businessAbn()]);
    }
    const results = await Promise.all([maybeAwardTradieReferral(referred.id), maybeAwardTradieReferral(other.id)]);
    assert.deepEqual(results.sort(), [false, true]);
    assert.equal(await getCreditBalance(referrer.id) + await getCreditBalance(alias.id), 10);
    const [row] = await sql<{ n: string }>(`select count(*)::text as n from referral_awards where referrer_business_abn = $1`, [identity.abn]);
    assert.equal(Number(row.n), 10);
  });

  it("rolls back the award if its ledger insert fails", async () => {
    const { referrer, referred } = await eligiblePair();
    await sql(`alter table credit_ledger add constraint test_reject_referral check (reason <> 'tradie_referral_bonus') not valid`);
    try {
      await assert.rejects(maybeAwardTradieReferral(referred.id));
      assert.equal((await sql(`select id from referral_awards where referred_user_id = $1`, [referred.id])).length, 0);
      assert.equal(await getCreditBalance(referrer.id), 0);
    } finally {
      await sql(`alter table credit_ledger drop constraint test_reject_referral`);
    }
  });
});
