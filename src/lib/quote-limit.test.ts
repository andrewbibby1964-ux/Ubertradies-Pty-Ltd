import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, beforeEach, describe, it } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { customerDeliveryCopy } from "./customer-delivery.ts";
import { quoteLimitMessage } from "./job-guards.ts";

const quotesApi = readFileSync(new URL("../app/api/jobs/[id]/quotes/route.ts", import.meta.url), "utf8");
const moreQuotesApi = readFileSync(new URL("../app/api/jobs/[id]/more-quotes/route.ts", import.meta.url), "utf8");
const jobApi = readFileSync(new URL("../app/api/jobs/[id]/route.ts", import.meta.url), "utf8");
const workspace = readFileSync(new URL("../components/JobWorkspace.tsx", import.meta.url), "utf8");
const moreQuotesButton = readFileSync(new URL("../components/GetMoreQuotesButton.tsx", import.meta.url), "utf8");
const dashboard = readFileSync(new URL("../app/dashboard/page.tsx", import.meta.url), "utf8");
const quoteLimit = readFileSync(new URL("./quote-limit.ts", import.meta.url), "utf8");
const migration = readFileSync(new URL("../../migrations/060_quote_limit_prompt.sql", import.meta.url), "utf8");

describe("Quote limit outreach and more quotes", () => {
  it("notifies the customer once when the quote cap is reached", () => {
    assert.match(quotesApi, /maybeNotifyQuoteLimitReached/);
    assert.match(quoteLimit, /quote_limit_notified_max is distinct from \$2/);
    assert.match(quoteLimit, /job\.is_sample/);
    assert.match(quoteLimit, /customer\.is_demo/);
    assert.match(quoteLimit, /event: "quote_limit_reached"/);
    assert.match(migration, /quote_limit_notified_max/);
    assert.match(migration, /quote_limit_reached/);
    assert.match(quoteLimit, /ensureQuoteLimitSchema/);
    assert.match(quoteLimit, /add column if not exists quote_limit_notified_max/);
  });

  it("lets only the job owner raise the quote cap", () => {
    assert.match(moreQuotesApi, /Only the customer who posted this job can ask for more quotes/);
    assert.match(moreQuotesApi, /403/);
    assert.match(quoteLimit, /allow_more_quotes = true/);
    assert.match(quoteLimit, /customer_id = \$3/);
    assert.match(jobApi, /canRequestMoreQuotes/);
  });

  it("shows Get more quotes on the job page and dashboard", () => {
    assert.match(workspace, /GetMoreQuotesButton/);
    assert.match(workspace, /canRequestMoreQuotes/);
    assert.match(workspace, /setCustomerQuoteLimitCopy\(payload.customerQuoteLimitCopy\)/);
    assert.match(workspace, /setCanRequestMoreQuotes\(false\)/);
    assert.match(moreQuotesButton, /Get more quotes/);
    assert.match(moreQuotesButton, /finally/);
    assert.match(moreQuotesButton, /connection dropped/);
    assert.match(dashboard, /GetMoreQuotesButton/);
    assert.match(dashboard, /Close job/);
    assert.match(dashboard, /yourJobs/);
    assert.match(workspace, /Close job/);
    assert.match(workspace, /Edit job/);
  });

  it("keeps tradie limit copy accurate at the cap", () => {
    assert.match(quoteLimitMessage(3), /already has 3 quotes/);
    assert.match(quoteLimitMessage(6), /6 quotes the client asked for/);
    assert.match(quoteLimitMessage(6), /ask for more quotes/);
    assert.match(quoteLimitMessage(10), /maximum of 10 quotes/);
  });

  it("includes the job link in the quote-limit notification", () => {
    const copy = customerDeliveryCopy({
      event: "quote_limit_reached",
      job: {
        id: "33333333-3333-4333-8333-333333333333",
        title: "Leaking tap",
        suburb: "Parramatta",
        region: "Sydney",
        status: "Quoted",
        quote_count: 3,
        max_quotes: 3,
      },
    });
    assert.match(copy.subject, /You've received 3 quotes/);
    assert.match(copy.sms, /You've received 3 quotes/);
    assert.match(copy.text, /Open the job: https:\/\/ubertradies.site\/jobs\/33333333-3333-4333-8333-333333333333/);
  });
});

describe("Quote limit SQL", () => {
  let db: PGlite;

  before(async () => {
    db = new PGlite();
    await db.exec(`
      create table jobs (
        id text primary key,
        customer_id text not null,
        status text not null default 'Quoted',
        max_quotes int not null default 3,
        allow_more_quotes boolean not null default false,
        quote_limit_notified_max int,
        is_sample boolean not null default false
      );
    `);
  });

  beforeEach(async () => {
    await db.exec(`delete from jobs;
      insert into jobs (id, customer_id, status, max_quotes) values ('j1', 'c1', 'Quoted', 3);`);
  });

  after(() => db.close());

  it("claims the quote-limit prompt only once per cap", async () => {
    const first = await db.query(
      `update jobs
       set quote_limit_notified_max = $2
       where id = $1
         and coalesce(max_quotes, 3) = $2
         and quote_limit_notified_max is distinct from $2
       returning id`,
      ["j1", 3],
    );
    const second = await db.query(
      `update jobs
       set quote_limit_notified_max = $2
       where id = $1
         and coalesce(max_quotes, 3) = $2
         and quote_limit_notified_max is distinct from $2
       returning id`,
      ["j1", 3],
    );
    assert.equal(first.rows.length, 1);
    assert.equal(second.rows.length, 0);
  });

  it("raises max quotes for the owner and hides the action at the cap", async () => {
    const other = await db.query(
      `update jobs
       set max_quotes = 6, allow_more_quotes = true
       where id = $1 and customer_id = $2 and status in ('Open', 'Quoted') and max_quotes < 10
       returning id`,
      ["j1", "c2"],
    );
    assert.equal(other.rows.length, 0);

    const raised = await db.query<{ max_quotes: number; allow_more_quotes: boolean }>(
      `update jobs
       set max_quotes = 6, allow_more_quotes = true
       where id = $1 and customer_id = $2 and status in ('Open', 'Quoted') and max_quotes < 10
       returning max_quotes, allow_more_quotes`,
      ["j1", "c1"],
    );
    assert.equal(raised.rows[0]?.max_quotes, 6);
    assert.equal(raised.rows[0]?.allow_more_quotes, true);

    await db.exec(`update jobs set max_quotes = 10 where id = 'j1'`);
    const capped = await db.query(
      `update jobs
       set max_quotes = 10, allow_more_quotes = true
       where id = $1 and customer_id = $2 and status in ('Open', 'Quoted') and max_quotes < 10
       returning id`,
      ["j1", "c1"],
    );
    assert.equal(capped.rows.length, 0);
  });
});
