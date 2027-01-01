import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  canOfferMoreQuotes,
  customerQuoteLimitCopy,
  DEFAULT_MAX_QUOTES,
  MAX_QUOTE_LIMIT,
  nextMaxQuotes,
  normalizeMaxQuotes,
  quoteLimitCopy,
  quoteLimitReachedNotice,
  quotePlacesRemaining,
} from "./contact.ts";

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
    assert.match(quoteLimitCopy(3, 3), /already has 3 quotes/);
    assert.match(quoteLimitCopy(3, 3), /client can ask for more quotes/);
    assert.match(quoteLimitCopy(10, 10), /maximum of 10 quotes/);
  });

  it("raises the quote cap by three places and stops at ten", () => {
    assert.equal(nextMaxQuotes(3), 6);
    assert.equal(nextMaxQuotes(6), 9);
    assert.equal(nextMaxQuotes(9), 10);
    assert.equal(nextMaxQuotes(10), 10);
    assert.equal(MAX_QUOTE_LIMIT, 10);
    assert.equal(quotePlacesRemaining(6, 3), 3);
  });

  it("offers more quotes only when the job is open and at or near its limit", () => {
    assert.equal(canOfferMoreQuotes({ status: "Quoted", maxQuotes: 3, quoteCount: 3 }), true);
    assert.equal(canOfferMoreQuotes({ status: "Open", maxQuotes: 3, quoteCount: 2 }), true);
    assert.equal(canOfferMoreQuotes({ status: "Quoted", maxQuotes: 3, quoteCount: 1 }), false);
    assert.equal(canOfferMoreQuotes({ status: "Booked", maxQuotes: 3, quoteCount: 3 }), false);
    assert.equal(canOfferMoreQuotes({ status: "Quoted", maxQuotes: 10, quoteCount: 10 }), false);
  });

  it("tells the customer they can get more quotes", () => {
    assert.match(customerQuoteLimitCopy(3, 3), /get more quotes/);
    assert.match(customerQuoteLimitCopy(6, 3), /3 quote places remaining/);
    assert.match(quoteLimitReachedNotice(3, 3), /You've received 3 quotes/);
    assert.match(quoteLimitReachedNotice(3, 3), /get more quotes/);
  });
});
