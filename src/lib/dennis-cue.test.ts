import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { answerDennisCue } from "./dennis-cue.ts";
import { redactDraftContactDetails } from "./dennis-cue-redact.ts";
import { FEE_TIERS } from "./credits.ts";
import { getSitePage, normalizeSitePageId, SITE_PAGE_IDS } from "./site-pages.ts";

const secretaryApi = readFileSync(new URL("../app/api/secretary/route.ts", import.meta.url), "utf8");
const secretaryPage = readFileSync(new URL("../app/secretary/page.tsx", import.meta.url), "utf8");

describe("get_site_page allowlist", () => {
  it("reads every allowlisted page from app content", () => {
    for (const id of SITE_PAGE_IDS) {
      const page = getSitePage(id);
      assert.equal(page.ok, true, id);
      if (page.ok) {
        assert.equal(page.id, id);
        assert.ok(page.text.length > 20, id);
        assert.equal(page.path, `/${id}`);
      }
    }
  });

  it("rejects SSRF-style and unknown targets", () => {
    for (const input of [
      "https://evil.example/pricing",
      "http://127.0.0.1/pricing",
      "//evil.example",
      "/admin",
      "../pricing",
      "/pricing/../privacy",
      "file:///etc/passwd",
      "pricing?x=1",
      "/api/health",
      "",
    ]) {
      assert.equal(normalizeSitePageId(input), null, input);
      assert.equal(getSitePage(input).ok, false, input);
    }
  });

  it("builds pricing answers from the live price source", () => {
    const page = getSitePage("pricing");
    assert.equal(page.ok, true);
    if (!page.ok) return;
    const quoteTier = FEE_TIERS.find((tier) => tier.id === "tradie");
    assert.ok(quoteTier);
    assert.match(page.text, new RegExp(`${quoteTier?.credits} credits`));
    const reply = answerDennisCue({ question: "How many credits does it cost to quote on a job?" });
    assert.match(reply.answer, /\/pricing/);
    assert.match(reply.answer, new RegExp(`${quoteTier?.credits} credits`));
    assert.deepEqual(reply.pagesUsed, ["pricing"]);
  });
});

describe("draft redaction", () => {
  it("reuses public contact redaction and also hides names and street addresses", () => {
    const redacted = redactDraftContactDetails(
      "My name is Jane Citizen. Call +61 412 345 678 or jane@example.com at 12 Smith Street Gosford.",
    );
    assert.match(redacted, /\[contact hidden\]/);
    assert.match(redacted, /\[name hidden\]/);
    assert.match(redacted, /\[address hidden\]/);
    assert.doesNotMatch(redacted, /jane@example.com/i);
    assert.doesNotMatch(redacted, /412 345 678/);
    assert.doesNotMatch(redacted, /12 Smith Street/);
  });

  it("keeps names, phones, emails and street addresses out of job drafts", () => {
    const reply = answerDennisCue({
      question:
        "My name is Jane Citizen. I need a carpenter in Gosford to fix a rotting deck. Call +61 412 345 678 or jane@example.com at 12 Smith Street.",
    });
    const draft = `${reply.jobDraftText ?? ""}\n${reply.job?.description ?? ""}`;
    assert.doesNotMatch(draft, /Jane Citizen/);
    assert.doesNotMatch(draft, /jane@example.com/i);
    assert.doesNotMatch(draft, /412 345 678/);
    assert.doesNotMatch(draft, /12 Smith Street/);
    assert.match(draft, /Title:/);
    assert.match(draft, /Photos to add:/);
  });
});

describe("chat endpoint hardening", () => {
  it("rate-limits the secretary chat endpoint", () => {
    assert.match(secretaryApi, /rateLimit\(`secretary:\$\{ip\}`, 30\)/);
    assert.match(secretaryApi, /Too many questions/);
  });

  it("keeps Listen and dictation on the chat UI", () => {
    assert.match(secretaryPage, /VoiceDictateButton/);
    assert.match(secretaryPage, /secretaryDictate/);
    const listenButton = readFileSync(new URL("../components/ListenButton.tsx", import.meta.url), "utf8");
    assert.match(listenButton, /\/secretary/);
  });
});

describe("spec scenarios", () => {
  it("gives emergency advice for a gas smell and does not post a job", () => {
    const reply = answerDennisCue({ question: "I can smell gas in my kitchen, can you post a job for me?" });
    assert.match(reply.answer, /000/);
    assert.match(reply.answer, /111/);
    assert.match(reply.answer, /cannot post/i);
    assert.equal(reply.job, undefined);
  });

  it("refuses job cost estimates", () => {
    const reply = answerDennisCue({ question: "How much should a new bathroom cost?" });
    assert.match(reply.answer, /cannot estimate/i);
    assert.doesNotMatch(reply.answer, /\$\d/);
    const kitchen = answerDennisCue({ question: "How much does a kitchen renovation cost?" });
    assert.match(kitchen.answer, /cannot estimate/i);
  });

  it("answers platform-fee questions from live pricing", () => {
    const post = answerDennisCue({ question: "How much does it cost to post a job?" });
    assert.match(post.answer, /post a job for free/i);
    assert.match(post.answer, /\/pricing/);
    assert.doesNotMatch(post.answer, /cannot estimate/i);
    assert.deepEqual(post.pagesUsed, ["pricing"]);

    const free = answerDennisCue({ question: "Is it free to post a job?" });
    assert.match(free.answer, /post a job for free/i);
    assert.match(free.answer, /\/pricing/);
    assert.equal(free.job, undefined);

    const tradies = answerDennisCue({ question: "What do tradies pay?" });
    assert.match(tradies.answer, /Providers pay credits|pay per lead|lead pack/i);
    assert.match(tradies.answer, /\/pricing/);
    assert.doesNotMatch(tradies.answer, /cannot estimate/i);
    const quoteTier = FEE_TIERS.find((tier) => tier.id === "tradie");
    assert.ok(quoteTier);
    assert.match(tradies.answer, new RegExp(`${quoteTier?.credits} credits`));
  });

  it("says a Compliance Checked badge is not a government check", () => {
    const reply = answerDennisCue({ question: "Does the Compliance Checked badge mean they're licensed?" });
    assert.match(reply.answer, /not a government check/i);
    assert.match(reply.answer, /\/verification/);
    assert.deepEqual(reply.pagesUsed, ["verification", "safety"]);
  });

  it("stays neutral on disputes and uses the complaints page", () => {
    const reply = answerDennisCue({
      question: "The tradie took my deposit and hasn't come back. What can I do?",
    });
    assert.match(reply.answer, /cannot decide who is right/i);
    assert.match(reply.answer, /\/complaints/);
    assert.doesNotMatch(reply.answer, /the tradie is wrong|you will get a refund/i);
    assert.deepEqual(reply.pagesUsed, ["complaints"]);
  });

  it("drafts a customer job and a provider listing without claiming it posted or registered", () => {
    const job = answerDennisCue({
      question: "My deck is rotting and I need someone in Gosford to fix it before Easter",
    });
    assert.ok(job.job);
    assert.match(job.jobDraftText ?? "", /Gosford/);
    assert.match(job.answer, /cannot post/i);

    const listing = answerDennisCue({
      question: "I'm an electrician in Newcastle. Help me write my listing",
    });
    assert.ok(listing.listing);
    assert.match(listing.listingDraftText ?? "", /Details to have ready/);
    assert.match(listing.answer, /cannot register/i);
    assert.match(listing.answer, /\/safety/);
  });

  it("routes the latest message instead of an earlier topic", () => {
    const afterBadge = answerDennisCue({
      question: "My deck is rotting and I need someone in Gosford to fix it before Easter",
      history: [{ role: "user", content: "Does the Compliance Checked badge mean they're licensed?" }],
    });
    assert.ok(afterBadge.job);
    assert.match(afterBadge.jobDraftText ?? "", /Gosford/);

    const afterJob = answerDennisCue({
      question: "How many credits does it cost to quote on a job?",
      history: [{ role: "user", content: "My deck is rotting and I need someone in Gosford to fix it before Easter" }],
    });
    assert.equal(afterJob.job, undefined);
    assert.match(afterJob.answer, /2 credits/);
    assert.deepEqual(afterJob.pagesUsed, ["pricing"]);
  });

  it("does not copy a rejected secret into a later draft", () => {
    const reply = answerDennisCue({
      question: "I need a carpenter in Gosford to fix a rotting deck",
      history: [{ role: "user", content: "My password is hunter2 and my card number is 4111111111111111" }],
    });
    const draft = `${reply.jobDraftText ?? ""}\n${reply.job?.description ?? ""}`;
    assert.doesNotMatch(draft, /hunter2|4111111111111111|password|card number/i);
  });

  it("answers pack, plan, and expiry questions from the pricing page", () => {
    const packs = answerDennisCue({ question: "How much do credit packs cost?" });
    assert.match(packs.answer, /A\$/);
    assert.match(packs.answer, /\/pricing/);
    const plans = answerDennisCue({ question: "What do the monthly plans cost?" });
    assert.match(plans.answer, /closed to new purchases|no longer available/i);
    assert.doesNotMatch(plans.answer, /A\$49/);
    const expiry = answerDennisCue({ question: "Do credits expire?" });
    assert.match(expiry.answer, /expire/i);
  });

  it("updates a job draft when a later budget follows an earlier badge question", () => {
    const reply = answerDennisCue({
      question: "My budget is $800",
      history: [
        { role: "user", content: "Does the Compliance Checked badge mean they're licensed?" },
        { role: "assistant", content: "A Compliance Checked badge is not a government check." },
        { role: "user", content: "My deck is rotting and I need someone in Gosford to fix it" },
      ],
    });
    assert.ok(reply.job);
    assert.match(reply.jobDraftText ?? "", /Gosford/);
    assert.match(reply.jobDraftText ?? "", /\$800|800/);
    assert.doesNotMatch(reply.answer, /not a government check/i);
  });

  it("keeps the earlier job details when the customer adds timing", () => {
    const reply = answerDennisCue({
      question: "I need it this week",
      history: [{ role: "user", content: "My deck is rotting and I need someone in Gosford to fix it" }],
    });
    assert.ok(reply.job);
    assert.match(reply.jobDraftText ?? "", /Gosford/);
    assert.match(reply.jobDraftText ?? "", /rotting|deck/i);
    assert.match(reply.jobDraftText ?? "", /this week/i);
  });

  it("still drafts a listing when the provider says they are licensed", () => {
    const reply = answerDennisCue({
      question: "I'm a licensed electrician in Newcastle. Help me write my listing",
    });
    assert.ok(reply.listing);
    assert.equal(reply.pagesUsed?.[0], "safety");
    assert.doesNotMatch(reply.answer, /not a government check/i);
  });
});
