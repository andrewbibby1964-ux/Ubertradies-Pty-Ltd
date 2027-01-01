import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import type { sql } from "./db.ts";
import { assertJobAcceptsQuote, assertQuoteCanBeAccepted, findSubmittedJob } from "./job-guards.ts";

describe("Double submit guards", () => {
  let db: PGlite;
  const query = (async (text: string, params: unknown[] = []) => (await db.query(text, params)).rows) as typeof sql;
  before(async () => {
    db = new PGlite();
    await db.exec(`
      create table users (id text primary key);
      create table jobs (id text primary key, customer_id text, status text default 'Open', max_quotes int);
      create table quotes (id text primary key, job_id text, tradie_id text, status text default 'submitted');
      insert into users values ('c1'), ('c2');
    `);
  });
  beforeEach(async () => {
    await db.exec(`delete from quotes; delete from jobs;
      insert into jobs (id, customer_id, max_quotes) values ('j1', 'c1', 2);`);
  });
  after(() => db.close());

  it("recognises a retry of the same submission, also after the job was booked", async () => {
    assert.equal((await findSubmittedJob(query, { customerId: "c1", submissionId: "j1" }))?.id, "j1");
    await db.exec(`update jobs set status = 'Booked'`);
    assert.equal((await findSubmittedJob(query, { customerId: "c1", submissionId: "j1" }))?.id, "j1");
  });

  it("lets a new submission through, and never returns another customer's job", async () => {
    assert.equal(await findSubmittedJob(query, { customerId: "c1", submissionId: "j2" }), null);
    assert.equal(await findSubmittedJob(query, { customerId: "c1", submissionId: null }), null);
    assert.equal(await findSubmittedJob(query, { customerId: "c2", submissionId: "j1" }), null);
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
