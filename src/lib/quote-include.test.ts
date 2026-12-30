import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  cleanIsoDate,
  DEFAULT_QUOTE_INCLUDE,
  formatQuoteDate,
  normalizeQuoteInclude,
  quoteIncludeFromJob,
} from "./quote-include.ts";

describe("Quote include prompts", () => {
  it("defaults to the standard comparison list", () => {
    assert.deepEqual(normalizeQuoteInclude(undefined), DEFAULT_QUOTE_INCLUDE);
    assert.deepEqual(normalizeQuoteInclude([]), DEFAULT_QUOTE_INCLUDE);
    assert.deepEqual(normalizeQuoteInclude(["price", "fees", "unknown"]), ["price", "fees"]);
  });

  it("reads stored job values", () => {
    assert.deepEqual(quoteIncludeFromJob(["availability", "price"]), ["availability", "price"]);
    assert.deepEqual(quoteIncludeFromJob('["timeframe"]'), ["timeframe"]);
  });

  it("accepts real calendar dates only", () => {
    assert.equal(cleanIsoDate("2026-12-31"), "2026-12-31");
    assert.equal(cleanIsoDate("2026-02-31"), null);
    assert.equal(cleanIsoDate("31/12/2026"), null);
  });

  it("keeps the calendar day and year when a date object or timestamp is shown", () => {
    assert.equal(formatQuoteDate("2027-01-06"), "2027-01-06");
    assert.equal(formatQuoteDate("2027-01-06T00:00:00.000Z"), "2027-01-06");
    assert.equal(formatQuoteDate(new Date("2027-01-06T00:00:00.000Z")), "2027-01-06");
    assert.equal(formatQuoteDate("Tue Jan 06 2027 00:00:00 GMT+0000"), "2027-01-06");
  });
});
