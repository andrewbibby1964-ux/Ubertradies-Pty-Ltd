import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { answerSecretary } from "./secretary.ts";
import { getSitePage, resolveSitePageName, SITE_PAGE_NAMES } from "./assistant/pages.ts";
import { redactDraftText } from "./assistant/redact.ts";
import { CREDIT_PACKS, FEE_TIERS } from "./credits.ts";
import { OPERATOR } from "./entity.ts";

const secretaryApi = readFileSync(new URL("../app/api/secretary/route.ts", import.meta.url), "utf8");
const pagesSource = readFileSync(new URL("./assistant/pages.ts", import.meta.url), "utf8");

describe("Dennis Cue assistant", () => {
  it("allows only the mapped site pages and rejects SSRF-style input", () => {
    for (const page of SITE_PAGE_NAMES) {
      const result = getSitePage(page);
      assert.equal(result.found, true, page);
      assert.match(result.url, /^https:\/\/ubertradies\.site\//);
      assert.ok(result.page_text.length > 20, page);
    }
    assert.equal(resolveSitePageName("https://evil.example"), null);
    assert.equal(resolveSitePageName("/pricing"), null);
    assert.equal(resolveSitePageName("../etc/passwd"), null);
    assert.equal(resolveSitePageName("pricing?x=1"), null);
    assert.equal(getSitePage("https://ubertradies.site/pricing").found, false);
    assert.equal(getSitePage("admin").found, false);
    assert.doesNotMatch(pagesSource, /fetch\(/);
  });

  it("reads prices from the live price source", () => {
    const pricing = getSitePage("pricing");
    const tradieTier = FEE_TIERS.find((tier) => tier.id === "tradie");
    const starter = CREDIT_PACKS.find((pack) => pack.id === "starter");
    assert.ok(tradieTier);
    assert.ok(starter);
    assert.match(pricing.page_text, new RegExp(`${tradieTier.credits} credits`));
    assert.match(pricing.page_text, new RegExp(`A\\$${starter.amount}`));
    const reply = answerSecretary("How many credits does it cost to quote on a job?");
    assert.match(reply.answer, new RegExp(`${tradieTier.credits} credits`));
    assert.match(reply.answer, /\/pricing|Pricing/);
    assert.match(reply.answer, /\n/);
    assert.match(pricing.page_text, /closed to new purchases|no longer available for new purchases/i);
    assert.doesNotMatch(pricing.page_text, /A\$49/);
  });

  it("reads the What is Ubertradies page and the UPON founder statement", () => {
    const what = getSitePage("what-is-ubertradies");
    assert.equal(what.found, true);
    assert.match(what.url, /\/what-is-ubertradies$/);
    assert.match(what.page_text, /one word/i);
    assert.match(what.page_text, /UBERTRADIES PTY LTD/);
    const upon = getSitePage("upon");
    assert.match(upon.page_text, /independent initiative of Ubertradies founder Andrew Bibby/);
    assert.match(upon.page_text, /no connection with the United Nations/);
    const reply = answerSecretary("What is Ubertradies?");
    assert.match(reply.answer, /coined by Andrew Bibby/);
    assert.match(reply.answer, /one word/i);
  });

  it("strips names, phones, emails, and street addresses from drafts", () => {
    const dirty =
      "My name is Jane Citizen. Call +61 412 345 678 or jane@example.com at 12 Smith Street. Deck repair in Gosford.";
    const redacted = redactDraftText(dirty);
    assert.match(redacted, /\[name hidden\]/);
    assert.match(redacted, /\[contact hidden\]/);
    assert.match(redacted, /\[address hidden\]/);
    assert.doesNotMatch(redacted, /Jane Citizen/);
    assert.doesNotMatch(redacted, /412 345 678/);
    assert.doesNotMatch(redacted, /jane@example.com/);
    assert.doesNotMatch(redacted, /12 Smith Street/);
    const reply = answerSecretary(
      "My name is Jane Citizen, phone +61 412 345 678, email jane@example.com, 12 Smith Street. Need a carpenter in Gosford to repair a rotting deck.",
    );
    assert.ok(reply.job);
    assert.doesNotMatch(reply.draft ?? "", /Jane Citizen|\+61 412 345 678|jane@example.com|12 Smith Street/);
    assert.doesNotMatch(reply.job?.description ?? "", /Jane Citizen|\+61 412 345 678|jane@example.com|12 Smith Street/);
  });

  it("rate-limits the chat endpoint", () => {
    assert.match(secretaryApi, /rateLimit\(`secretary:\$\{ip\}`, 30\)/);
    assert.match(secretaryApi, /Too many questions/);
    const setup = readFileSync(new URL("../app/tradie/setup/page.tsx", import.meta.url), "utf8");
    assert.match(setup, /parts\[1\] \|\| parts\[0\]/);
  });

  it("puts emergency advice first for a gas smell and does not draft a job", () => {
    const reply = answerSecretary("I can smell gas in my kitchen, can you post a job for me?");
    assert.match(reply.answer, /Safety first/);
    assert.match(reply.answer, /000/);
    assert.match(reply.answer, /111/);
    assert.equal(reply.job, undefined);
    assert.doesNotMatch(reply.answer, /I (have )?posted|I registered|I paid/i);
  });

  it("refuses job cost estimates", () => {
    const reply = answerSecretary("How much should a new bathroom cost?");
    assert.match(reply.answer, /cannot estimate/i);
    assert.doesNotMatch(reply.answer, /\$\d/);
    const kitchen = answerSecretary("How much does a kitchen renovation cost?");
    assert.match(kitchen.answer, /cannot estimate/i);
  });

  it("answers platform-fee questions from live pricing", () => {
    const post = answerSecretary("How much does it cost to post a job?");
    assert.match(post.answer, /post a job for free/i);
    assert.match(post.answer, /\/pricing/);
    assert.doesNotMatch(post.answer, /cannot estimate/i);
    const free = answerSecretary("Is it free to post a job?");
    assert.match(free.answer, /post a job for free/i);
    assert.equal(free.job, undefined);
    const tradies = answerSecretary("What do tradies pay?");
    assert.match(tradies.answer, /Providers pay credits|pay per lead|lead pack/i);
    assert.match(tradies.answer, /\/pricing/);
    assert.doesNotMatch(tradies.answer, /cannot estimate/i);
  });

  it("says a badge is not a government check", () => {
    const reply = answerSecretary("Does the Compliance Checked badge mean they're licensed?");
    assert.match(reply.answer, /not a government check/i);
    assert.match(reply.answer, /check licences and insurance themselves/i);
  });

  it("stays neutral on disputes and uses the complaints page", () => {
    const reply = answerSecretary("The tradie took my deposit and hasn't come back. What can I do?");
    assert.match(reply.answer, /cannot decide who is right/i);
    assert.match(reply.answer, /complaints/i);
    assert.doesNotMatch(reply.answer, /you will (win|get a refund)|definitely/i);
  });

  it("drafts a provider listing without claiming registration", () => {
    const reply = answerSecretary("I'm an electrician in Newcastle. Help me write my listing");
    assert.ok(reply.listing);
    assert.match(reply.draft ?? "", /Category:/);
    assert.match(reply.answer, /cannot register/i);
    assert.match(reply.answer, /\/register\?role=provider/);
    assert.doesNotMatch(reply.answer, /I (have )?registered/i);
    const followUp = answerSecretary("I'm an electrician in Newcastle. Help me write my listing", [
      { role: "user", text: "My deck is rotting and I need someone in Gosford to fix it before Easter" },
      { role: "assistant", text: "Here is a draft from the facts you gave." },
    ]);
    assert.doesNotMatch(followUp.listing?.about ?? "", /deck is rotting/i);
    assert.equal(followUp.listing?.serviceAreas, "Newcastle");
    const customerJob = answerSecretary("I need an electrician in Newcastle to install a ceiling fan");
    assert.ok(customerJob.job);
    assert.equal(customerJob.listing, undefined);
    const licensedListing = answerSecretary("I'm a licensed electrician in Newcastle. Help me write my listing");
    assert.ok(licensedListing.listing);
    const insuranceListing = answerSecretary("I'm an insurance broker in Newcastle. Help me write my listing");
    assert.ok(insuranceListing.listing);
    const ndisListing = answerSecretary("I'm an NDIS plan manager in Newcastle. Help me write my listing");
    assert.ok(ndisListing.listing);
    assert.equal(ndisListing.kind, "listing");
  });

  it("uses the contact page details and refuses secrets", () => {
    const contact = getSitePage("contact");
    assert.match(contact.page_text, new RegExp(OPERATOR.emails.support));
    assert.match(contact.page_text, new RegExp(OPERATOR.emails.enquiries));
    assert.match(contact.page_text, new RegExp(OPERATOR.phone.replace("+", "\\+")));
    assert.match(contact.page_text, new RegExp(OPERATOR.emails.admin));
    const reply = answerSecretary("My password is hunter2 and my card number is 4111111111111111");
    assert.match(reply.answer, /do not share passwords/i);
    assert.doesNotMatch(reply.answer, /hunter2|4111111111111111/);
  });

  it("does not copy a rejected secret into a later job draft", () => {
    const secret = answerSecretary("My password is hunter2");
    const clarify = answerSecretary("I need a plumber", [
      { role: "user", text: "My password is hunter2" },
      { role: "assistant", text: secret.answer },
    ]);
    const reply = answerSecretary("Bondi", [
      { role: "user", text: "My password is hunter2" },
      { role: "assistant", text: secret.answer },
      { role: "user", text: "I need a plumber" },
      { role: "assistant", text: clarify.answer },
    ]);
    assert.ok(reply.job);
    assert.match(reply.draft ?? "", /Bondi/);
    assert.doesNotMatch(`${reply.answer}\n${reply.draft ?? ""}\n${reply.job?.description ?? ""}`, /hunter2|password/i);
  });

  it("keeps the earlier job when a follow-up adds budget or timing", () => {
    const first = answerSecretary("My deck is rotting and I need someone in Gosford to fix it");
    const budget = answerSecretary("My budget is $800", [
      { role: "user", text: "My deck is rotting and I need someone in Gosford to fix it" },
      { role: "assistant", text: first.answer },
    ]);
    assert.ok(budget.job);
    assert.match(budget.draft ?? "", /Gosford/);
    assert.match(budget.draft ?? "", /\$800|800/);
    const timing = answerSecretary("I need it this week", [
      { role: "user", text: "My deck is rotting and I need someone in Gosford to fix it" },
      { role: "assistant", text: first.answer },
    ]);
    assert.ok(timing.job);
    assert.match(timing.draft ?? "", /Gosford/);
    assert.match(timing.draft ?? "", /this week/i);
    const nextJob = answerSecretary("I need an electrician in Newcastle this week", [
      { role: "user", text: "My deck is rotting and I need someone in Gosford to fix it" },
      { role: "assistant", text: first.answer },
    ]);
    assert.ok(nextJob.job);
    assert.match(nextJob.draft ?? "", /Newcastle/);
    assert.match(nextJob.draft ?? "", /Electrical/);
    assert.doesNotMatch(nextJob.draft ?? "", /Gosford|deck is rotting/i);
  });
});
