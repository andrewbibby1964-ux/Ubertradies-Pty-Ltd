import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { customerDeliveryCopy } from "./customer-delivery.ts";
import {
  channelsForLeadDelivery,
  leadDeliveryCopy,
  normalizeLeadDeliveryChannel,
  summarizeLeadDelivery,
  validateLeadDeliveryChoice,
} from "./lead-delivery.ts";
import { approvedFromEmail, sendEmail, sendSms } from "./notify.ts";
import { isValidMobilePhone, toE164 } from "./phone.ts";

const originalFetch = globalThis.fetch;
const originalEnv = {
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN,
  TWILIO_FROM_NUMBER: process.env.TWILIO_FROM_NUMBER,
  LEAD_DELIVERY_FROM_EMAIL: process.env.LEAD_DELIVERY_FROM_EMAIL,
};

afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe("Lead delivery preference", () => {
  it("defaults unknown channels to email and lists the chosen routes", () => {
    assert.equal(normalizeLeadDeliveryChannel("sms"), "sms");
    assert.equal(normalizeLeadDeliveryChannel("fax"), "email");
    assert.deepEqual(channelsForLeadDelivery("email"), ["email"]);
    assert.deepEqual(channelsForLeadDelivery("sms"), ["sms"]);
    assert.deepEqual(channelsForLeadDelivery("both"), ["email", "sms"]);
  });

  it("requires a valid email for email or both, and a mobile for SMS or both", () => {
    assert.equal(validateLeadDeliveryChoice({ channel: "email", email: "tradie@example.com", phone: "" }).ok, true);
    assert.equal(validateLeadDeliveryChoice({ channel: "sms", email: "tradie@example.com", phone: "0412 345 678" }).ok, true);
    assert.equal(validateLeadDeliveryChoice({ channel: "both", email: "tradie@example.com", phone: "+61412345678" }).ok, true);
    const missingEmail = validateLeadDeliveryChoice({ channel: "email", email: "not-an-email", phone: "0412345678" });
    assert.equal(missingEmail.ok, false);
    const missingPhone = validateLeadDeliveryChoice({ channel: "sms", email: "tradie@example.com", phone: "123" });
    assert.equal(missingPhone.ok, false);
    const bothMissingPhone = validateLeadDeliveryChoice({ channel: "both", email: "tradie@example.com", phone: "" });
    assert.equal(bothMissingPhone.ok, false);
  });

  it("formats Australian mobiles as E.164", () => {
    assert.equal(toE164("0412 345 678"), "+61412345678");
    assert.equal(toE164("61412345678"), "+61412345678");
    assert.equal(toE164("+61 412 345 678"), "+61412345678");
    assert.equal(isValidMobilePhone("0412345678"), true);
    assert.equal(isValidMobilePhone("0298765432"), false);
  });

  it("includes job details and the job link in accepted-lead copy", () => {
    const copy = leadDeliveryCopy({
      job: {
        id: "11111111-1111-4111-8111-111111111111",
        title: "Leaking kitchen tap",
        suburb: "Parramatta",
        region: "Sydney",
        description: "Replace the mixer tap.",
        customer_name: "Alex",
        customer_email: "alex@example.com",
        customer_phone: "0400111222",
      },
      includeContact: true,
    });
    assert.match(copy.subject, /Leaking kitchen tap/);
    assert.match(copy.text, /Parramatta, Sydney/);
    assert.match(copy.text, /alex@example.com/);
    assert.match(copy.text, /0400111222/);
    assert.match(copy.text, /https:\/\/ubertradies.site\/jobs\/11111111-1111-4111-8111-111111111111/);
    assert.match(copy.text, /UBERTRADIES PTY LTD/);
    assert.match(copy.sms, /ubertradies.site\/jobs\/11111111-1111-4111-8111-111111111111/);
  });
});

describe("Customer job notifications", () => {
  it("builds posted, quote, booking, and status copy", () => {
    const job = {
      id: "22222222-2222-4222-8222-222222222222",
      title: "Fence repair",
      suburb: "Bondi",
      region: "Sydney",
      status: "Quoted" as const,
    };
    assert.match(customerDeliveryCopy({ event: "job_posted", job }).subject, /posted/);
    assert.match(customerDeliveryCopy({ event: "quote_received", job }).text, /quote/);
    assert.match(customerDeliveryCopy({ event: "booking_accepted", job }).sms, /Fence repair/);
    assert.match(customerDeliveryCopy({ event: "status_updated", job: { ...job, status: "Booked" } }).subject, /Booked/);
  });

  it("validates customer email and SMS choices the same way", () => {
    assert.equal(validateLeadDeliveryChoice({ channel: "both", email: "client@example.com", phone: "0499 888 777" }).ok, true);
    assert.equal(validateLeadDeliveryChoice({ channel: "sms", email: "client@example.com", phone: "" }).ok, false);
  });
});

describe("Email and SMS dispatch", () => {
  it("uses only an approved ubertradies.org sender", () => {
    assert.equal(approvedFromEmail("Uber Tradies <operations@ubertradies.org>"), "Uber Tradies <operations@ubertradies.org>");
    assert.equal(approvedFromEmail("Bad <noreply@gmail.com>"), "Uber Tradies <operations@ubertradies.org>");
  });

  it("queues email and SMS when provider keys are missing", async () => {
    delete process.env.RESEND_API_KEY;
    delete process.env.TWILIO_ACCOUNT_SID;
    delete process.env.TWILIO_AUTH_TOKEN;
    delete process.env.TWILIO_FROM_NUMBER;
    const email = await sendEmail("tradie@example.com", "Lead", "Details");
    const sms = await sendSms("0412345678", "Details");
    assert.equal(email.status, "queued_provider_not_configured");
    assert.equal(sms.status, "queued_provider_not_configured");
  });

  it("sends email through Resend and SMS through Twilio when keys exist", async () => {
    process.env.RESEND_API_KEY = "re_test";
    process.env.TWILIO_ACCOUNT_SID = "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";
    process.env.TWILIO_AUTH_TOKEN = "token";
    process.env.TWILIO_FROM_NUMBER = "+61400000000";
    const calls: Array<{ url: string; body: string }> = [];
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({ url: String(input), body: String(init?.body ?? "") });
      return new Response("{}", { status: 200 });
    }) as typeof fetch;

    const email = await sendEmail("tradie@example.com", "Lead accepted", "Job details");
    const sms = await sendSms("0412 345 678", "Lead accepted");
    assert.equal(email.status, "sent");
    assert.equal(sms.status, "sent");
    assert.equal(calls[0]?.url, "https://api.resend.com/emails");
    assert.match(calls[0]?.body ?? "", /operations@ubertradies.org/);
    assert.match(calls[1]?.url ?? "", /api.twilio.com/);
    assert.match(calls[1]?.body ?? "", /To=%2B61412345678/);
  });

  it("summarises queued delivery without treating acceptance as failed", () => {
    const summary = summarizeLeadDelivery({
      channel: "both",
      deliveries: [
        { channel: "email", destination: "tradie@example.com", status: "queued_provider_not_configured", detail: "" },
        { channel: "sms", destination: "+61412345678", status: "queued_provider_not_configured", detail: "" },
      ],
    });
    assert.match(summary, /shown on this page/);
    assert.match(summary, /automatically/);
  });
});
