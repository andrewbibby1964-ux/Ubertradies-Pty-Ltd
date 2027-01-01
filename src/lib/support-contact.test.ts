import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  supportContactFromEnv,
  supportHoursFromEnv,
  supportPhoneFromEnv,
  supportTelHref,
} from "./support-contact.ts";

const header = readFileSync(new URL("../components/SiteHeader.tsx", import.meta.url), "utf8");
const footer = readFileSync(new URL("../components/SiteFooter.tsx", import.meta.url), "utf8");
const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const supportUi = readFileSync(new URL("../components/SupportCall.tsx", import.meta.url), "utf8");
const entity = readFileSync(new URL("./entity.ts", import.meta.url), "utf8");
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

describe("Tap-to-call support", () => {
  it("hides the button when the support phone env is unset or unsafe", () => {
    assert.equal(supportPhoneFromEnv(""), null);
    assert.equal(supportPhoneFromEnv("   "), null);
    assert.equal(supportPhoneFromEnv("javascript:alert(1)"), null);
    assert.equal(supportContactFromEnv("", "Weekdays 9-5"), null);
    assert.equal(supportTelHref(null), null);
  });

  it("builds a tel link from NEXT_PUBLIC_SUPPORT_PHONE and optional hours", () => {
    assert.equal(supportPhoneFromEnv("+61 420 000 000"), "+61 420 000 000");
    assert.equal(supportTelHref("+61 420 000 000"), "tel:+61420000000");
    assert.equal(supportHoursFromEnv("  Weekdays 9am–5pm  "), "Weekdays 9am–5pm");
    const contact = supportContactFromEnv("1800 000 000", "Weekdays 9-5");
    assert.equal(contact?.telHref, "tel:1800000000");
    assert.equal(contact?.hours, "Weekdays 9-5");
  });

  it("reads the number from env on every page and never hard-codes a support phone", () => {
    assert.match(header, /SupportCallLink/);
    assert.match(footer, /SupportCallLink/);
    assert.match(layout, /FloatingSupportCall/);
    assert.match(supportUi, /supportContactFromEnv/);
    assert.match(supportUi, /callUberTradies/);
    assert.doesNotMatch(supportUi, /420 112 731/);
    assert.doesNotMatch(supportUi, /\+61420112731/);
    assert.match(entity, /phoneTel/);
    assert.match(css, /\.support-call-fab \{[^}]*bottom:\s*calc\(max\(1rem, env\(safe-area-inset-bottom\)\) \+ 3\.6rem \+ 1rem\)/s);
    assert.match(css, /body\.has-privacy-notice \.support-call-fab/);
    assert.match(css, /@media \(min-width: 768px\) \{\s*\.support-call-fab \{\s*display: none;/);
  });
});
