import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isRecommendationRole, parseRecommendationInput } from "./recommendations.ts";

describe("Genuine recommendations", () => {
  it("accepts a complete genuine recommendation", () => {
    const parsed = parseRecommendationInput({
      authorName: "Alex Chen",
      authorRole: "customer",
      location: "Sydney",
      trade: "Plumbing",
      body: "Posted a leaking tap job and compared genuine quotes from local providers.",
      rating: 5,
    });
    assert.equal(parsed.ok, true);
    if (parsed.ok) {
      assert.equal(parsed.honeypot, false);
      assert.equal(parsed.value.author_role, "customer");
      assert.equal(parsed.value.rating, 5);
    }
  });

  it("rejects short copy, invalid roles, and out-of-range ratings", () => {
    assert.equal(isRecommendationRole("admin"), false);
    assert.equal(parseRecommendationInput({ authorName: "A", authorRole: "customer", body: "Too short" }).ok, false);
    assert.equal(
      parseRecommendationInput({
        authorName: "Alex Chen",
        authorRole: "admin",
        body: "Posted a leaking tap job and compared genuine quotes from local providers.",
      }).ok,
      false,
    );
    assert.equal(
      parseRecommendationInput({
        authorName: "Alex Chen",
        authorRole: "tradie",
        body: "Posted a leaking tap job and compared genuine quotes from local providers.",
        rating: 9,
      }).ok,
      false,
    );
  });

  it("flags honeypot submissions without treating them as valid public reviews", () => {
    const parsed = parseRecommendationInput({
      authorName: "Spam Bot",
      authorRole: "partner",
      body: "This looks like a recommendation but the hidden field is filled.",
      companyWebsite: "https://spam.example",
    });
    assert.equal(parsed.ok, true);
    if (parsed.ok) assert.equal(parsed.honeypot, true);
  });
});
