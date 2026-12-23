import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cleanWebsite } from "./validate.ts";

describe("Website addresses", () => {
  it("accepts http and https websites and adds https when the protocol is missing", () => {
    assert.equal(cleanWebsite("https://example.com/pools"), "https://example.com/pools");
    assert.equal(cleanWebsite("example.com"), "https://example.com");
    assert.equal(cleanWebsite("javascript:alert(1)"), "");
    assert.equal(cleanWebsite("not a site"), "");
  });
});
