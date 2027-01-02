import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { emailVerifyLink } from "./email-verify.ts";
import { completionIsAwardable } from "./job-completion.ts";
import { redactPublicContactDetails } from "./public-jobs.ts";
import { redactDraftContactDetails } from "./dennis-cue-redact.ts";
import { redactDraftText } from "./assistant/redact.ts";
import { sanitizeWorkCaption } from "./work-photos.ts";
import { normalizeForMatch } from "./text-normalize.ts";
import type { Job } from "./types.ts";

const secretaryApi = readFileSync(new URL("../app/api/secretary/route.ts", import.meta.url), "utf8");
const secretaryContactApi = readFileSync(new URL("../app/api/secretary/contact/route.ts", import.meta.url), "utf8");
const jobsApi = readFileSync(new URL("../app/api/jobs/route.ts", import.meta.url), "utf8");
const quotesApi = readFileSync(new URL("../app/api/jobs/[id]/quotes/route.ts", import.meta.url), "utf8");
const messagesApi = readFileSync(new URL("../app/api/jobs/[id]/messages/route.ts", import.meta.url), "utf8");
const jobApi = readFileSync(new URL("../app/api/jobs/[id]/route.ts", import.meta.url), "utf8");
const reviewsApi = readFileSync(new URL("../app/api/jobs/[id]/reviews/route.ts", import.meta.url), "utf8");
const verifyApi = readFileSync(new URL("../app/api/auth/verify-email/route.ts", import.meta.url), "utf8");
const verifyPage = readFileSync(new URL("../app/verify-email/page.tsx", import.meta.url), "utf8");
const emailVerify = readFileSync(new URL("./email-verify.ts", import.meta.url), "utf8");
const completion = readFileSync(new URL("./job-completion.ts", import.meta.url), "utf8");
const workspace = readFileSync(new URL("../components/JobWorkspace.tsx", import.meta.url), "utf8");
const dashboard = readFileSync(new URL("../app/dashboard/page.tsx", import.meta.url), "utf8");
const migration = readFileSync(new URL("../../migrations/061_security_review_rate_limits.sql", import.meta.url), "utf8");
const apiSource = readFileSync(new URL("./api.ts", import.meta.url), "utf8");

describe("Unicode contact redaction", () => {
  it("normalises non-breaking spaces, narrow spaces, and zero-width marks before hiding phones and emails", () => {
    assert.equal(normalizeForMatch("0412\u00A0345\u202F678"), "0412 345 678");
    assert.equal(normalizeForMatch("jane\u200B@example.com"), "jane@example.com");
    assert.match(redactPublicContactDetails("Call 0412\u00A0345\u00A0678 today"), /\[contact hidden\]/);
    assert.doesNotMatch(redactPublicContactDetails("Call 0412\u00A0345\u00A0678 today"), /0412/);
    assert.match(redactPublicContactDetails("Write to jane\u200B@example.com"), /\[contact hidden\]/);
    assert.doesNotMatch(redactPublicContactDetails("Write to jane\u200B@example.com"), /jane@example.com/);
    assert.match(redactPublicContactDetails("Ring 0412\u2007345\u2007678"), /\[contact hidden\]/);
    assert.match(redactPublicContactDetails("Call ٠٤١٢٣٤٥٦٧٨ today"), /\[contact hidden\]/);
    assert.doesNotMatch(redactPublicContactDetails("Call ٠٤١٢٣٤٥٦٧٨ today"), /٠٤١٢/);
    assert.match(sanitizeWorkCaption("Call 0412\u00A0345 678 after the job"), /\[contact hidden\]/);
    assert.match(sanitizeWorkCaption("Call 0412\u0300345 678 after the job"), /\[contact hidden\]/);
    assert.equal(sanitizeWorkCaption("नमस्ते กรุงเทพ"), "नमस्ते กรุงเทพ");
    assert.match(redactDraftContactDetails("Call +61\u202F412\u202F345\u202F678"), /\[contact hidden\]/);
    assert.match(redactDraftText("Email jane\u00A0@example.com about the deck"), /\[contact hidden\]/);
    assert.equal(redactPublicContactDetails("नमस्ते กรุงเทพ"), "नमस्ते กรุงเทพ");
    assert.match(redactPublicContactDetails("Call 0412\u0300345\u0300678 today"), /\[contact hidden\]/);
    assert.doesNotMatch(redactPublicContactDetails("Call 0412\u0300345\u0300678 today"), /0412/);
    assert.equal(redactPublicContactDetails("🔧 Call 0412 345 678 today"), "🔧 Call [contact hidden] today");
    assert.equal(redactPublicContactDetails("😀 email jane@example.com please"), "😀 email [contact hidden] please");
    assert.doesNotMatch(redactPublicContactDetails("👍👍 Ring +61 412 345 678"), /412/);
  });
});

describe("Completion and reviews", () => {
  it("lets only the customer confirm after the booked provider asks, and awards reviews only after genuine completion", () => {
    assert.match(jobApi, /Only the booked provider can ask the customer to confirm completion/);
    assert.match(jobApi, /The customer must confirm that this job is complete/);
    assert.match(jobApi, /The provider needs to ask you to confirm completion first/);
    assert.match(jobApi, /alreadyRequested/);
    assert.match(jobApi, /toProviderJob\(job, contactUnlocked\)/);
    assert.match(completion, /completion_requested_at is not null/);
    assert.match(completion, /completion_disputed_at is null/);
    assert.match(completion, /completion_disputed_at = null/);
    assert.match(workspace, /provider can ask again/);
    assert.match(reviewsApi, /completionIsAwardable/);
    assert.match(workspace, /job.completion_requested_at && !job.completion_disputed_at/);
    assert.equal(
      completionIsAwardable({
        status: "Completed",
        completion_confirmed_at: null,
        completion_auto_at: null,
        is_sample: false,
      } as Job),
      false,
    );
    assert.equal(
      completionIsAwardable({
        status: "Completed",
        completion_confirmed_at: "2026-12-01T00:00:00.000Z",
        completion_auto_at: null,
        is_sample: false,
      } as Job),
      true,
    );
  });
});

describe("Email verification", () => {
  it("uses single-use hashed tokens, hash-fragment links, and per-user resend limits", () => {
    assert.match(emailVerify, /email_verify_token_hash/);
    assert.match(emailVerify, /email_verify_expires_at > now\(\)/);
    assert.match(emailVerify, /email_verified_at is null/);
    assert.match(emailVerifyLink("abc"), /\/verify-email#token=abc$/);
    assert.doesNotMatch(emailVerify, /verify-email\?token=/);
    assert.match(verifyApi, /verify-email-user:/);
    assert.match(verifyPage, /location.hash/);
    assert.match(jobsApi, /requireVerifiedEmail/);
    assert.match(jobsApi, /findRecentDuplicateJob/);
    assert.match(quotesApi, /requireVerifiedEmail/);
    assert.match(dashboard, /Confirm your email before posting a job/);
  });
});

describe("Rate limits and request caps", () => {
  it("caps JSON bodies and rate-limits chat, quotes, messages, and public posts", () => {
    assert.match(apiSource, /MAX_JSON_BYTES = 64 \* 1024/);
    assert.match(apiSource, /BodyTooLargeError/);
    assert.match(apiSource, /content-length/);
    assert.match(apiSource, /value.byteLength/);
    assert.match(apiSource, /reader.cancel/);
    assert.match(secretaryApi, /secretary-user:/);
    assert.match(secretaryApi, /BLOCKED_CLIENT_FIELDS/);
    assert.match(secretaryApi, /MAX_HISTORY/);
    assert.match(secretaryContactApi, /interval '10 minutes'/);
    assert.match(quotesApi, /quote-submit:/);
    assert.match(messagesApi, /job-message:/);
    assert.match(messagesApi, /duplicate: true/);
    assert.match(migration, /secretary_messages_email_created_idx/);
  });
});
