import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { OPERATOR } from "./entity.ts";
import { abrLookupUrl, isValidAbn, looksLikeAbn, officialRegisterLinks } from "./legal-identity.ts";

describe("Legal identification", () => {
  it("accepts the operator ABN and rejects an invalid checksum", () => {
    assert.equal(isValidAbn(OPERATOR.abn), true);
    assert.equal(isValidAbn("72 702 459 256"), true);
    assert.equal(isValidAbn("12 345 678 901"), false);
    assert.equal(isValidAbn("ABN 72-702-459-256"), true);
    assert.equal(isValidAbn("NZBN 72 702 459 256"), false);
    assert.equal(isValidAbn(" abn: 72 702 459 256 "), true);
    assert.equal(isValidAbn(`ABN${" ".repeat(50)}x`), false);
    assert.equal(looksLikeAbn("NZBN 9429041234567"), false);
    assert.equal(abrLookupUrl(OPERATOR.abn), "https://abr.business.gov.au/ABN/View?abn=72702459256");
  });

  it("returns official register links for listed trades", () => {
    const links = officialRegisterLinks(["electrical", "medicine"]);
    assert.ok(links.some((item) => /electrical/i.test(item.label)));
    assert.ok(links.some((item) => /ahpra|medical/i.test(item.label) || /ahpra/i.test(item.href)));
  });
});
