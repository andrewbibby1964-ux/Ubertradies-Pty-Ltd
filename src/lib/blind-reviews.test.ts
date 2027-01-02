import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  canEditOwnReview,
  canSeeCounterpartReview,
  reminderDayDue,
  reviewsShouldPublish,
} from "./blind-reviews.ts";
import { reviewReminderCopy } from "./review-email.ts";

const reviewsApi = readFileSync(new URL("../app/api/jobs/[id]/reviews/route.ts", import.meta.url), "utf8");
const queries = readFileSync(new URL("./queries.ts", import.meta.url), "utf8");
const reminders = readFileSync(new URL("./review-reminders.ts", import.meta.url), "utf8");
const cron = readFileSync(new URL("../app/api/cron/reviews/route.ts", import.meta.url), "utf8");
const cronAuth = readFileSync(new URL("./cron-auth.ts", import.meta.url), "utf8");
const migration = readFileSync(new URL("../../migrations/054_blind_reviews_and_work_pairs.sql", import.meta.url), "utf8");
const reviewStore = readFileSync(new URL("./review-store.ts", import.meta.url), "utf8");
const jobApi = readFileSync(new URL("../app/api/jobs/[id]/route.ts", import.meta.url), "utf8");
const workspace = readFileSync(new URL("../components/JobWorkspace.tsx", import.meta.url), "utf8");
const clientPage = readFileSync(new URL("../app/clients/[id]/page.tsx", import.meta.url), "utf8");
const publicProfile = readFileSync(new URL("../app/tradies/[id]/page.tsx", import.meta.url), "utf8");

describe("Two-sided blind reviews", () => {
  it("publishes when both parties submit or after 14 days", () => {
    const completedAt = "2026-01-01T00:00:00.000Z";
    assert.equal(
      reviewsShouldPublish({
        customerSubmitted: true,
        tradieSubmitted: false,
        completedAt,
        now: new Date("2026-01-10T00:00:00.000Z"),
      }),
      false,
    );
    assert.equal(
      reviewsShouldPublish({
        customerSubmitted: true,
        tradieSubmitted: true,
        completedAt,
        now: new Date("2026-01-02T00:00:00.000Z"),
      }),
      true,
    );
    assert.equal(
      reviewsShouldPublish({
        customerSubmitted: true,
        tradieSubmitted: false,
        completedAt,
        now: new Date("2026-01-15T00:00:00.000Z"),
      }),
      true,
    );
  });

  it("hides the counterpart review until publish and blocks edits after publishing", () => {
    assert.equal(canSeeCounterpartReview({ published: false, viewerIsParty: true }), false);
    assert.equal(canSeeCounterpartReview({ published: true, viewerIsParty: true }), true);
    assert.equal(canSeeCounterpartReview({ published: false, viewerIsParty: false, viewerIsOperator: true }), true);
    assert.equal(canEditOwnReview({ submitted: true, published: false }), true);
    assert.equal(canEditOwnReview({ submitted: true, published: true }), false);
    assert.equal(canEditOwnReview({ submitted: true, published: false, windowClosed: true }), false);
  });

  it("schedules reminder emails around day 3 and day 10 while a review is pending", () => {
    const completedAt = "2026-01-01T00:00:00.000Z";
    assert.equal(
      reminderDayDue({ completedAt, submitted: false, sentDays: [], now: new Date("2026-01-03T12:00:00.000Z") }),
      null,
    );
    assert.equal(
      reminderDayDue({ completedAt, submitted: false, sentDays: [], now: new Date("2026-01-04T00:00:00.000Z") }),
      3,
    );
    assert.equal(
      reminderDayDue({ completedAt, submitted: false, sentDays: [3], now: new Date("2026-01-11T00:00:00.000Z") }),
      10,
    );
    assert.equal(
      reminderDayDue({ completedAt, submitted: true, sentDays: [], now: new Date("2026-01-11T00:00:00.000Z") }),
      null,
    );
    assert.equal(
      reminderDayDue({ completedAt, submitted: false, sentDays: [3, 10], now: new Date("2026-01-16T00:00:00.000Z") }),
      null,
    );
  });

  it("escapes reminder email copy and keeps existing reviews on the original table", () => {
    const copy = reviewReminderCopy({
      recipientName: `<script>alert(1)</script>Alex`,
      role: "customer",
      jobTitle: `Tap <img src=x onerror=alert(1)>`,
      jobId: "job-1",
      reminderDay: 3,
    });
    assert.doesNotMatch(copy.html, /<script>/);
    assert.doesNotMatch(copy.html, /<img /);
    assert.match(copy.html, /&lt;img src=x onerror=alert\(1\)&gt;/);
    assert.match(migration, /create table if not exists job_party_reviews/);
    assert.doesNotMatch(migration, /drop table reviews/i);
    assert.doesNotMatch(migration, /delete from reviews/i);
    assert.match(queries, /from reviews r/);
    assert.match(queries, /pr.published_at is not null/);
  });

  it("rate-limits submissions, skips demo reviews, and keeps customer ratings off public pages", () => {
    assert.match(reviewsApi, /rateLimit\(`review-submit:\$\{user\.id\}`/);
    assert.match(reviewsApi, /Demo and sample jobs cannot leave public reviews/);
    assert.match(reviewsApi, /u\.is_demo = false/);
    assert.match(reviewsApi, /Published reviews cannot be edited/);
    assert.match(reviewStore, /if \(!rows\[0\]\) throw new Error\("PUBLISHED"\)/);
    assert.match(reviewStore, /from jobs where id = \$1 for update/);
    assert.match(jobApi, /completed_at = case when \$1 = 'Completed'/);
    assert.match(workspace, /14 days/);
    assert.match(clientPage, /Customer ratings are shown to providers only/);
    assert.doesNotMatch(publicProfile, /customerRating/);
    assert.doesNotMatch(publicProfile, /Customer rating/);
  });

  it("sends reminders through Resend with existing-style daily caps and a locked cron route", () => {
    assert.match(reminders, /sendEmail/);
    assert.match(reminders, /REVIEW_REMINDER_EMAIL_PER_DAY/);
    assert.match(reminders, /REVIEW_REMINDER_EMAIL_PER_USER_DAY/);
    assert.match(reminders, /status in \('sent', 'reserved'\)/);
    assert.match(reminders, /reserved/);
    assert.match(reminders, /interval '14 days'/);
    assert.match(reminders, /\$1::timestamptz - interval '14 days'/);
    assert.match(reminders, /now\.toISOString\(\)/);
    assert.match(reminders, /pg_advisory_xact_lock/);
    assert.match(reminders, /reserveReminderWithinCap/);
    assert.match(reminders, /if \(capped\) return false;/);
    assert.doesNotMatch(reminders, /Review reminder rate limit reached/);
    assert.match(reminders, /is_demo = false/);
    assert.match(cron, /if \(!cronAuthorized\(request\)\)/);
    assert.match(cronAuth, /CRON_SECRET/);
    assert.match(cronAuth, /Bearer \$\{secret\}/);
  });
});
