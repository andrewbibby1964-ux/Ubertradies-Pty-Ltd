import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isPublicOpenJob, publicJobOmitsPrivateFields, redactPublicContactDetails, toPublicJob } from "./public-jobs.ts";
import type { Job } from "./types.ts";

const sampleJob: Job = {
  id: "00000000-0000-4000-8000-000000000301",
  customer_id: "00000000-0000-4000-8000-000000000101",
  title: "Replace a leaking tap",
  trade_slug: "plumbing",
  suburb: "Westlands",
  region: "Nairobi",
  country: "Kenya",
  description: "Call 0412 345 678 or email owner@example.com about the leaking tap.",
  budget_min: "80",
  budget_max: "160",
  urgency: "this_week",
  status: "Open",
  booked_quote_id: null,
  is_sample: true,
  created_at: "2026-12-25T00:00:00.000Z",
  updated_at: "2026-12-25T00:00:00.000Z",
  customer_name: "Private Customer",
  customer_email: "owner@example.com",
  customer_phone: "+254700000000",
  quote_count: 1,
};

describe("Public open jobs", () => {
  it("strips customer identity and contact details from public listings", () => {
    const publicJob = toPublicJob(sampleJob);
    assert.equal(publicJobOmitsPrivateFields(publicJob), true);
    assert.equal(publicJob.title, sampleJob.title);
    assert.equal(publicJob.suburb, "");
    assert.equal(publicJob.country, "Kenya");
    assert.doesNotMatch(publicJob.description, /owner@example.com/);
    assert.doesNotMatch(publicJob.description, /0412 345 678/);
    assert.match(publicJob.description, /\[contact hidden\]/);
  });

  it("hides contact details typed into the title or the location", () => {
    const publicJob = toPublicJob({
      ...sampleJob,
      title: "Leaking tap, call 0412 345 678",
      region: "Nairobi owner@example.com",
    });
    assert.equal(publicJob.title, "Leaking tap, call [contact hidden]");
    assert.equal(publicJob.region, "Nairobi [contact hidden]");
  });

  it("treats only open and quoted jobs as public listings", () => {
    assert.equal(isPublicOpenJob({ status: "Open", is_sample: false }), true);
    assert.equal(isPublicOpenJob({ status: "Quoted", is_sample: false }), true);
    assert.equal(isPublicOpenJob({ status: "Booked", is_sample: false }), false);
    assert.equal(isPublicOpenJob({ status: "Completed", is_sample: false }), false);
    assert.equal(isPublicOpenJob({ status: "Cancelled", is_sample: false }), false);
  });

  it("keeps sample and demo jobs off the public board", () => {
    assert.equal(isPublicOpenJob({ status: "Open", is_sample: true }), false);
    assert.equal(isPublicOpenJob({ status: "Quoted", is_sample: true }), false);
  });

  it("redacts emails and phone numbers without removing the work description", () => {
    assert.equal(
      redactPublicContactDetails("Need a plumber in Newcastle. Ring +61 420 112 731."),
      "Need a plumber in Newcastle. Ring [contact hidden].",
    );
    assert.equal(
      redactPublicContactDetails("Need a plumber in Newcastle. Ring +61\u00A0420\u00A0112\u00A0731."),
      "Need a plumber in Newcastle. Ring [contact hidden].",
    );
  });
});
