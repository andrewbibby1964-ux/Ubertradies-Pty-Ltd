import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  canEditReview,
  reminderDayDue,
  reviewsAreDue,
  shouldPublishReviews,
} from "./blind-reviews.ts";

const queries = readFileSync(new URL("./queries.ts", import.meta.url), "utf8");
const publish = readFileSync(new URL("./review-publish.ts", import.meta.url), "utf8");

describe("Blind reviews", () => {
  it("publishes when both sides have submitted", () => {
    assert.equal(
      shouldPublishReviews({
        customerSubmitted: true,
        tradieSubmitted: true,
        completedAt: "2026-12-01T00:00:00.000Z",
        now: new Date("2026-12-02T00:00:00.000Z"),
      }),
      true,
    );
  });

  it("keeps a one-sided review hidden before day 14", () => {
    assert.equal(
      shouldPublishReviews({
        customerSubmitted: true,
        tradieSubmitted: false,
        completedAt: "2026-12-01T00:00:00.000Z",
        now: new Date("2026-12-10T00:00:00.000Z"),
      }),
      false,
    );
  });

  it("publishes a pending review after 14 days", () => {
    assert.equal(reviewsAreDue("2026-12-01T00:00:00.000Z", new Date("2026-12-15T00:00:00.000Z")), true);
    assert.equal(
      shouldPublishReviews({
        customerSubmitted: true,
        tradieSubmitted: false,
        completedAt: "2026-12-01T00:00:00.000Z",
        now: new Date("2026-12-15T00:00:00.000Z"),
      }),
      true,
    );
  });

  it("schedules reminders around day 3 and day 10", () => {
    assert.equal(reminderDayDue("2026-12-01T00:00:00.000Z", new Date("2026-12-04T00:00:00.000Z")), 3);
    assert.equal(reminderDayDue("2026-12-01T00:00:00.000Z", new Date("2026-12-11T00:00:00.000Z")), 10);
    assert.equal(reminderDayDue("2026-12-01T00:00:00.000Z", new Date("2026-12-02T00:00:00.000Z")), null);
  });

  it("blocks edits after publishing", () => {
    assert.equal(canEditReview(null), true);
    assert.equal(canEditReview("2026-12-20T00:00:00.000Z"), false);
  });

  it("publishes only due reviews for the tradie or customer being viewed", () => {
    assert.match(queries, /publishDueReviewsForTradie\(tradieId\)/);
    assert.match(queries, /publishDueReviewsForCustomer\(customerId\)/);
    assert.doesNotMatch(queries, /publishAllDueReviews/);
    assert.match(publish, /completed_at <= now\(\) - interval '14 days'/);
    assert.doesNotMatch(publish, /publishDueReviewsForJob\(job\.id\)/);
  });
});
