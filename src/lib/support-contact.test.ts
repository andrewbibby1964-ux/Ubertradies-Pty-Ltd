import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { supportContactFromEnv } from "./support-contact.ts";

describe("Support call contact", () => {
  it("hides the button when the phone env var is unset", () => {
    assert.equal(supportContactFromEnv("", "Weekdays 9 to 5"), null);
    assert.equal(supportContactFromEnv(undefined, undefined), null);
  });

  it("builds a tel link from the configured number", () => {
    const contact = supportContactFromEnv("+61 400 000 000", "Weekdays 9am to 5pm AEST");
    assert.ok(contact);
    assert.equal(contact?.phoneTel, "+61400000000");
    assert.equal(contact?.hours, "Weekdays 9am to 5pm AEST");
  });

  it("rejects values that are not phone numbers", () => {
    assert.equal(supportContactFromEnv("javascript:alert(1)"), null);
    assert.equal(supportContactFromEnv("call me"), null);
  });
});
