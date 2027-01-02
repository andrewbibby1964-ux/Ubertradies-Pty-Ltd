import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, beforeEach, describe, it } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { JOB_STATUSES } from "./constants.ts";
import { CLOSED_JOB_STATUS, jobCanBeClosed, jobCanBeEdited, parseJobOwnerEdit } from "./job-owner.ts";
import { isPublicOpenJob } from "./public-jobs.ts";

const jobApi = readFileSync(new URL("../app/api/jobs/[id]/route.ts", import.meta.url), "utf8");
const workspace = readFileSync(new URL("../components/JobWorkspace.tsx", import.meta.url), "utf8");
const dashboard = readFileSync(new URL("../app/dashboard/page.tsx", import.meta.url), "utf8");
const migration = readFileSync(new URL("../../migrations/059_job_cancelled.sql", import.meta.url), "utf8");
const openJobs = readFileSync(new URL("./queries.ts", import.meta.url), "utf8");

describe("Customer job close and edit", () => {
  it("adds Cancelled to the job status list and schema", () => {
    assert.equal(JOB_STATUSES.includes("Cancelled"), true);
    assert.equal(CLOSED_JOB_STATUS, "Cancelled");
    assert.match(migration, /Cancelled/);
    assert.match(migration, /jobs_status_check/);
  });

  it("lets owners close open or quoted jobs, and edit only before quotes", () => {
    assert.equal(jobCanBeClosed("Open"), true);
    assert.equal(jobCanBeClosed("Quoted"), true);
    assert.equal(jobCanBeClosed("Booked"), false);
    assert.equal(jobCanBeClosed("Cancelled"), false);
    assert.equal(jobCanBeEdited("Open", 0), true);
    assert.equal(jobCanBeEdited("Open", 1), false);
    assert.equal(jobCanBeEdited("Quoted", 0), false);
  });

  it("keeps cancelled jobs off public open listings", () => {
    assert.equal(isPublicOpenJob({ status: "Cancelled", is_sample: false }), false);
    assert.match(openJobs, /j\.status in \('Open', 'Quoted'\)/);
  });

  it("enforces owner-only close and edit on the job API", () => {
    assert.match(jobApi, /Only the customer who posted this job can close it/);
    assert.match(jobApi, /Only the customer who posted this job can edit it/);
    assert.match(jobApi, /customer_id = \$3 and status in \('Open', 'Quoted'\)/);
    assert.match(jobApi, /action === "close"/);
    assert.match(jobApi, /action === "edit"/);
    assert.match(jobApi, /not exists \(select 1 from quotes where job_id = \$6\)/);
  });

  it("shows Close job with a confirmation step on the job page and dashboard", () => {
    assert.match(workspace, /Close job/);
    assert.match(workspace, /Confirm close/);
    assert.match(workspace, /Keep job open/);
    assert.match(workspace, /Edit job/);
    assert.match(workspace, /status: data.job\?\.status \?\? "Cancelled"/);
    assert.match(workspace, /cache: "no-store"/);
    assert.match(dashboard, /Close job/);
    assert.match(dashboard, /Confirm close/);
    assert.match(dashboard, /yourJobs/);
  });

  it("rejects a short description and a reversed budget", () => {
    assert.equal("error" in parseJobOwnerEdit({ title: "Tap", description: "Too short" }), true);
    assert.equal(
      "error" in
        parseJobOwnerEdit({
          title: "Leaking tap",
          description: "The kitchen tap has been dripping for two days.",
          budgetMin: 400,
          budgetMax: 200,
        }),
      true,
    );
    const parsed = parseJobOwnerEdit({
      title: "Leaking tap",
      description: "The kitchen tap has been dripping for two days.",
      budgetMin: 150,
      budgetMax: 300,
      urgency: "urgent",
    });
    assert.equal("error" in parsed, false);
    if (!("error" in parsed)) {
      assert.equal(parsed.urgency, "urgent");
      assert.equal(parsed.budgetMin, 150);
    }
  });
});

describe("Customer job close SQL", () => {
  let db: PGlite;

  before(async () => {
    db = new PGlite();
    await db.exec(`
      create table jobs (
        id text primary key,
        customer_id text not null,
        title text not null,
        description text not null,
        budget_min numeric,
        budget_max numeric,
        urgency text not null default 'flexible',
        status text not null default 'Open'
          check (status in ('Open', 'Quoted', 'Booked', 'In Progress', 'Completed'))
      );
      create table quotes (id text primary key, job_id text not null);
    `);
    await db.exec(migration);
  });

  beforeEach(async () => {
    await db.exec(`delete from quotes; delete from jobs;
      insert into jobs (id, customer_id, title, description, status)
      values ('j1', 'c1', 'Leaking tap', 'The kitchen tap has been dripping for two days.', 'Open');`);
  });

  after(() => db.close());

  it("closes a job only for the owner and drops it from open listings", async () => {
    const other = await db.query(
      `update jobs set status = 'Cancelled' where id = $1 and customer_id = $2 and status in ('Open', 'Quoted') returning id`,
      ["j1", "c2"],
    );
    assert.equal(other.rows.length, 0);

    const closed = await db.query<{ status: string }>(
      `update jobs set status = 'Cancelled' where id = $1 and customer_id = $2 and status in ('Open', 'Quoted') returning status`,
      ["j1", "c1"],
    );
    assert.equal(closed.rows[0]?.status, "Cancelled");

    const open = await db.query(`select id from jobs where status in ('Open', 'Quoted')`);
    assert.equal(open.rows.length, 0);
  });

  it("edits title and budget only while the job has no quotes", async () => {
    const edited = await db.query<{ title: string }>(
      `update jobs
       set title = $1, description = $2, budget_min = $3, budget_max = $4, urgency = $5
       where id = $6 and customer_id = $7 and status = 'Open'
         and not exists (select 1 from quotes where job_id = $6)
       returning title`,
      ["Fixed tap", "The kitchen tap still drips after the washer change.", 120, 240, "this_week", "j1", "c1"],
    );
    assert.equal(edited.rows[0]?.title, "Fixed tap");

    await db.exec(`insert into quotes (id, job_id) values ('q1', 'j1'); update jobs set status = 'Quoted' where id = 'j1';`);
    const blocked = await db.query(
      `update jobs set title = 'Nope' where id = $1 and customer_id = $2 and status = 'Open'
         and not exists (select 1 from quotes where job_id = $1)
       returning id`,
      ["j1", "c1"],
    );
    assert.equal(blocked.rows.length, 0);
  });
});
