import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cleanWebsite } from "./validate.ts";
import { normalizeForMatch } from "./text-normalize.ts";

describe("Website addresses", () => {
  it("accepts http and https websites and adds https when the protocol is missing", () => {
    assert.equal(cleanWebsite("https://example.com/pools"), "https://example.com/pools");
    assert.equal(cleanWebsite("example.com"), "https://example.com");
    assert.equal(cleanWebsite("javascript:alert(1)"), "");
    assert.equal(cleanWebsite("not a site"), "");
  });
});

describe("Unicode normalisation", () => {
  it("maps compatibility characters and unusual spaces before later checks", () => {
    assert.equal(normalizeForMatch("ＡＢＣ\u00A0def"), "ABC def");
    assert.equal(normalizeForMatch("٠٤١٢"), "0412");
    assert.equal(normalizeForMatch("नमस्ते"), "नमस्ते");
    assert.equal(normalizeForMatch("กรุงเทพ"), "กรุงเทพ");
  });
});
