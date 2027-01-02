import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { convertAudAmount, toStripeMinorUnits } from "./convert.ts";
import { STRIPE_CURRENCIES, isStripeCurrency } from "./currencies.ts";
import { FALLBACK_RATES_FROM_AUD } from "./fallback-rates.ts";
import { fallbackFxTable, getDailyFxRates, resetFxCacheForTests } from "./rates.ts";

describe("Stripe presentment currencies", () => {
  it("lists more than 135 Stripe-supported currencies including AUD", () => {
    assert.ok(STRIPE_CURRENCIES.length >= 135);
    assert.equal(isStripeCurrency("JPY"), true);
    assert.equal(isStripeCurrency("KWD"), true);
    assert.equal(isStripeCurrency("AUD"), true);
    assert.equal(isStripeCurrency("XXX"), false);
  });
});

describe("Currency conversion and Stripe minor units", () => {
  it("keeps AUD amounts in cents", () => {
    const quote = convertAudAmount(5, "AUD", fallbackFxTable());
    assert.equal(quote.convertedAmount, 5);
    assert.equal(quote.stripeAmount, 500);
    assert.equal(toStripeMinorUnits(10, "USD"), 1000);
  });

  it("charges zero-decimal currencies without multiplying by 100", () => {
    assert.equal(toStripeMinorUnits(500, "JPY"), 500);
    assert.equal(toStripeMinorUnits(1200, "KRW"), 1200);
    assert.equal(toStripeMinorUnits(25000, "VND"), 25000);
    const quote = convertAudAmount(5, "JPY", {
      rates: { ...FALLBACK_RATES_FROM_AUD, JPY: 100 },
      asOf: "test",
      source: "fallback",
    });
    assert.equal(quote.convertedAmount, 500);
    assert.equal(quote.stripeAmount, 500);
  });

  it("charges three-decimal currencies in thousandths with a trailing zero", () => {
    assert.equal(toStripeMinorUnits(5.124, "KWD") % 10, 0);
    assert.equal(toStripeMinorUnits(1.234, "BHD"), 1230);
    const quote = convertAudAmount(10, "JOD", {
      rates: { ...FALLBACK_RATES_FROM_AUD, JOD: 0.46 },
      asOf: "test",
      source: "fallback",
    });
    assert.equal(quote.stripeAmount % 10, 0);
    assert.ok(quote.stripeAmount > 0);
  });

  it("represents ISK and UGX as two-decimal Stripe amounts ending in 00", () => {
    assert.equal(toStripeMinorUnits(5, "ISK"), 500);
    assert.equal(toStripeMinorUnits(5, "UGX"), 500);
  });

  it("falls back to the safe rate table when the FX API is unreachable", async () => {
    resetFxCacheForTests();
    const table = await getDailyFxRates(async () => {
      throw new Error("offline");
    });
    assert.equal(table.source, "fallback");
    assert.equal(table.rates.AUD, 1);
    assert.ok(table.rates.EUR > 0);
  });
});
