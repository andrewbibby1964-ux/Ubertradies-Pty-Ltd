import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { customerContactView } from "./customer-contact.ts";
import { LOCALES } from "./i18n/locales.ts";
import { en, getDictionary } from "./i18n/dictionaries.ts";

const dashboard = readFileSync(new URL("../app/dashboard/page.tsx", import.meta.url), "utf8");
const contactCard = readFileSync(new URL("../components/CustomerContactDetails.tsx", import.meta.url), "utf8");
const meRoute = readFileSync(new URL("../app/api/auth/me/route.ts", import.meta.url), "utf8");
const contactRoute = readFileSync(new URL("../app/api/auth/contact/route.ts", import.meta.url), "utf8");
const clientProfile = readFileSync(new URL("./queries.ts", import.meta.url), "utf8");
const clientPage = readFileSync(new URL("../app/clients/[id]/page.tsx", import.meta.url), "utf8");
const clientApi = readFileSync(new URL("../app/api/clients/[id]/route.ts", import.meta.url), "utf8");

const CONTACT_KEYS = [
  "yourContactDetails",
  "yourContactDetailsHelp",
  "notAddedYet",
  "addContactPhone",
  "updateContactPhone",
  "contactPhoneSaved",
  "contactPhoneSaveError",
  "cancelContactPhoneEdit",
  "contactPhone",
  "contactEmail",
  "saveContactPhone",
] as const;

describe("Customer dashboard contact details", () => {
  it("shows the signed-in customer's own email and phone from /api/auth/me", () => {
    assert.match(dashboard, /fetch\("\/api\/auth\/me"\)/);
    assert.match(dashboard, /<CustomerContactDetails/);
    assert.match(dashboard, /email=\{me\.email\}/);
    assert.match(dashboard, /phone=\{me\.phone\}/);
    assert.match(contactCard, /customerContactView\(\{ email, phone \}\)/);
    assert.match(contactCard, /t\("yourContactDetails"\)/);
    assert.match(contactCard, /t\("contactEmail"\)/);
    assert.match(contactCard, /t\("contactPhone"\)/);
    assert.match(contactCard, /contact\.email/);
    assert.match(contactCard, /contact\.phone/);
    assert.match(meRoute, /getCurrentUser/);
    assert.match(meRoute, /publicUser\(user\)/);
  });

  it("shows a missing-phone empty state and lets the customer add or update their number", () => {
    assert.equal(en.notAddedYet, "Not added yet");
    assert.match(contactCard, /t\("notAddedYet"\)/);
    assert.match(contactCard, /t\("addContactPhone"\)/);
    assert.match(contactCard, /t\("updateContactPhone"\)/);
    assert.match(contactCard, /fetch\("\/api\/auth\/contact"/);
    assert.match(contactCard, /method: "PATCH"/);
    assert.match(contactCard, /finally \{\s*setBusy\(false\);/);
    assert.match(contactCard, /t\("contactPhoneSaveError"\)/);
    assert.match(contactRoute, /withUser/);
    assert.match(contactRoute, /where id = \$1/);
    assert.match(contactRoute, /\[user\.id, phone\]/);
    assert.match(contactRoute, /publicUser\(updated\)/);
  });

  it("never copies another user's contact details onto the dashboard", () => {
    const other = customerContactView({ email: "other@example.com", phone: "0400 000 000" });
    const signedIn = customerContactView({ email: "owner@example.com", phone: "0412 345 678" });
    assert.equal(signedIn.email, "owner@example.com");
    assert.equal(signedIn.phone, "0412 345 678");
    assert.notEqual(signedIn.email, other.email);
    assert.notEqual(signedIn.phone, other.phone);
    assert.doesNotMatch(dashboard, /customer_email|customer_phone|contact_email|contact_phone/);
    assert.doesNotMatch(contactCard, /customer_email|customer_phone|\/api\/clients|\/api\/jobs/);
  });

  it("handles a missing phone number without inventing contact details", () => {
    const missing = customerContactView({ email: "owner@example.com", phone: null });
    assert.equal(missing.hasPhone, false);
    assert.equal(missing.phone, "");
    assert.equal(missing.email, "owner@example.com");
    const blank = customerContactView({ email: "  ", phone: "   " });
    assert.equal(blank.hasEmail, false);
    assert.equal(blank.hasPhone, false);
  });

  it("keeps public client information free of phone numbers and email addresses", () => {
    assert.match(
      clientProfile,
      /select id, name, suburb, region, country, client_type, bio, website_url, is_demo/,
    );
    assert.doesNotMatch(
      clientProfile.slice(clientProfile.indexOf("export async function getClientProfile")),
      /select id, name, suburb, region, country, client_type, bio, website_url, is_demo, email/,
    );
    assert.doesNotMatch(clientPage, /client\.email|client\.phone/);
    assert.doesNotMatch(clientApi, /email|phone/);
  });

  it("translates the new contact-detail labels in every supported language", () => {
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of CONTACT_KEYS) {
        assert.equal(typeof dictionary[key], "string");
        assert.ok(dictionary[key].length > 0, `${locale.code} missing ${key}`);
        if (locale.code !== "en") {
          assert.notEqual(dictionary[key], en[key], `${locale.code} still English for ${key}`);
        }
      }
    }
  });
});
