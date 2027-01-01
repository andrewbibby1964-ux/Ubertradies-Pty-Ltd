import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import type { sql } from "./db.ts";
import { assertJobAcceptsQuote, assertQuoteCanBeAccepted, findJustPostedJob } from "./job-guards.ts";

describe("Double submit guards", () => {
  let db: PGlite;
  const query = (async (text: string, params: unknown[] = []) => (await db.query(text, params)).rows) as typeof sql;
  const post = {
    customerId: "c1",
    title: "Leaking tap",
    trade: "plumbing",
    suburb: "Parramatta",
    region: "Sydney",
    country: null,
    workMode: "onsite",
    propertyKind: "residential",
    paymentSchedule: "full",
    description: "Kitchen tap leaking badly.",
    budgetMin: null,
    budgetMax: 250.5,
    urgency: "flexible",
    maxQuotes: 2,
    deliveryChannel: "email",
    quoteInclude: ["gst", "materials"],
  };

  before(async () => {
    db = new PGlite();
    await db.exec(`
      create table users (id text primary key);
      create table jobs (id text primary key, customer_id text, title text, trade_slug text, suburb text, region text,
        country text, work_mode text default 'onsite', property_kind text default 'residential',
        payment_schedule text default 'full', budget_min numeric(10,2), budget_max numeric(10,2),
        urgency text default 'flexible', customer_delivery_channel text default 'email',
        quote_include jsonb default '["gst", "materials"]',
        description text, status text default 'Open', max_quotes int, created_at timestamptz default now());
      create table quotes (id text primary key, job_id text, tradie_id text, status text default 'submitted');
      insert into users values ('c1'), ('c2');
    `);
  });
  beforeEach(async () => {
    await db.exec(`delete from quotes; delete from jobs;
      insert into jobs (id, customer_id, title, trade_slug, suburb, region, description, max_quotes, budget_max)
      values ('j1', 'c1', 'Leaking tap', 'plumbing', 'Parramatta', 'Sydney', 'Kitchen tap leaking badly.', 2, 250.5);`);
  });
  after(() => db.close());

  it("recognises the same job posted moments ago", async () => {
    assert.equal((await findJustPostedJob(query, post))?.id, "j1");
  });

  it("recognises a retry after the first copy was booked", async () => {
    await db.exec(`update jobs set status = 'Booked'`);
    assert.equal((await findJustPostedJob(query, post))?.id, "j1");
  });

  it("lets a repost through when any chosen setting changed", async () => {
    const changes: Partial<typeof post>[] = [
      { budgetMax: 400 },
      { propertyKind: "commercial" },
      { paymentSchedule: "stages" },
      { urgency: "urgent" },
      { maxQuotes: 5 },
      { workMode: "remote" },
      { deliveryChannel: "sms" },
      { quoteInclude: ["gst"] },
    ];
    for (const change of changes) {
      assert.equal(await findJustPostedJob(query, { ...post, ...change }), null, JSON.stringify(change));
    }
  });

  it("lets a different job, another customer, or a later repeat through", async () => {
    assert.equal(await findJustPostedJob(query, { ...post, title: "Blocked drain" }), null);
    assert.equal(await findJustPostedJob(query, { ...post, customerId: "c2" }), null);
    await db.exec(`update jobs set created_at = now() - interval '10 minutes'`);
    assert.equal(await findJustPostedJob(query, post), null);
  });

  it("refuses a second quote from the same tradie and quotes over the limit", async () => {
    await assertJobAcceptsQuote(query, { jobId: "j1", tradieId: "t1" });
    await db.exec(`insert into quotes (id, job_id, tradie_id) values ('q1', 'j1', 't1')`);
    await assert.rejects(assertJobAcceptsQuote(query, { jobId: "j1", tradieId: "t1" }), /already quoted/);
    await db.exec(`insert into quotes (id, job_id, tradie_id) values ('q2', 'j1', 't2')`);
    await assert.rejects(assertJobAcceptsQuote(query, { jobId: "j1", tradieId: "t3" }), /already has the 2 quotes/);
  });

  it("refuses quotes and acceptances on a booked job", async () => {
    await db.exec(`insert into quotes (id, job_id, tradie_id) values ('q1', 'j1', 't1')`);
    await assertQuoteCanBeAccepted(query, { jobId: "j1", quoteId: "q1" });
    await db.exec(`update jobs set status = 'Booked'`);
    await assert.rejects(assertQuoteCanBeAccepted(query, { jobId: "j1", quoteId: "q1" }), /already booked/);
    await assert.rejects(assertJobAcceptsQuote(query, { jobId: "j1", tradieId: "t2" }), /no longer accepting/);
  });
});
