import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_MAX_QUOTES, normalizeMaxQuotes, quoteLimitCopy } from "./contact.ts";

describe("Quote limits and contact copy", () => {
  it("keeps the default limit at three quotes", () => {
    assert.equal(DEFAULT_MAX_QUOTES, 3);
    assert.equal(normalizeMaxQuotes(false, 8), 3);
  });

  it("lets a client ask for more than three quotes", () => {
    assert.equal(normalizeMaxQuotes(true, 5), 5);
    assert.equal(normalizeMaxQuotes(true, 20), 10);
  });

  it("tells tradies the three-quote limit", () => {
    assert.match(quoteLimitCopy(3, 1), /up to 3 quotes unless the client asks for more/);
    assert.match(quoteLimitCopy(5, 1), /up to 5 quotes/);
  });
});
