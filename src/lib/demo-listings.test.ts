import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  DEMO_JOBS,
  SEEDED_DEMO_JOBS,
  getDemoJob,
  isDemoJobId,
  listDemoJobsForAreas,
  listDemoJobsForCustomer,
  mergeDemoJobs,
} from "./demo-jobs.ts";
import { DEMO_TRADIES, getDemoTradie, isDemoTradieId, mergeDemoTradies } from "./demo-tradies.ts";
import { LOCALES } from "./i18n/locales.ts";
import { en, getDictionary } from "./i18n/dictionaries.ts";

const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const jobsPage = readFileSync(new URL("../app/jobs/page.tsx", import.meta.url), "utf8");
const tradiesPage = readFileSync(new URL("../app/tradies/page.tsx", import.meta.url), "utf8");
const tradieProfile = readFileSync(new URL("../app/tradies/[id]/page.tsx", import.meta.url), "utf8");
const demoTradies = readFileSync(new URL("../app/demo/tradies/page.tsx", import.meta.url), "utf8");
const demoTradieProfile = readFileSync(new URL("../app/demo/tradies/[id]/page.tsx", import.meta.url), "utf8");
const demoJob = readFileSync(new URL("../app/demo/jobs/[id]/page.tsx", import.meta.url), "utf8");
const dashboard = readFileSync(new URL("../app/dashboard/page.tsx", import.meta.url), "utf8");
const customerHub = readFileSync(new URL("../components/DemoCustomerHub.tsx", import.meta.url), "utf8");
const jobsApi = readFileSync(new URL("../app/api/jobs/route.ts", import.meta.url), "utf8");
const openJobsApi = readFileSync(new URL("../app/api/jobs/open/route.ts", import.meta.url), "utf8");
const tradiesApi = readFileSync(new URL("../app/api/tradies/route.ts", import.meta.url), "utf8");

describe("Try Demo seeded listings", () => {
  it("keeps the public front page and live directory free of demo listings", () => {
    assert.doesNotMatch(home, /Your Jobs|yourJobs|OpenJobsBoard|listOpenJobs|DEMO_JOBS|SEEDED_DEMO_JOBS|DEMO_TRADIES|listDemoTradies/);
    assert.doesNotMatch(home, /SampleBadge/);
    assert.doesNotMatch(home, /liveActivityTitle|verifiedLiveNote|foundingCountsNote|marketplaceCounts/);
    assert.match(jobsPage, /TradieJobsPrompt/);
    assert.match(tradiesPage, /listTradies/);
    assert.doesNotMatch(tradiesPage, /listDemoTradies|DEMO_TRADIES/);
    assert.match(tradieProfile, /getTradieById\(tradieIdFromParam\(id\)\)/);
    assert.doesNotMatch(tradieProfile, /getTradieById\(id, true\)/);
    assert.match(openJobsApi, /listOpenJobs/);
    assert.doesNotMatch(openJobsApi, /listDemoSampleJobs|DEMO_JOBS/);
    assert.match(tradiesApi, /listTradies/);
    assert.doesNotMatch(tradiesApi, /listDemoTradies/);
  });

  it("showcases seeded sample jobs and providers only inside Try Demo", () => {
    assert.ok(SEEDED_DEMO_JOBS.length >= 10);
    assert.ok(DEMO_JOBS.length >= 20);
    assert.ok(DEMO_TRADIES.length >= 12);
    assert.equal(listDemoJobsForCustomer().some((job) => job.title.includes("Switchboard upgrade in Bondi")), true);
    assert.equal(isDemoJobId("demo-job-101"), true);
    assert.equal(getDemoJob("demo-job-102")?.is_sample, true);
    assert.equal(isDemoTradieId("demo-tradie-01"), true);
    assert.equal(getDemoTradie("demo-tradie-01")?.is_sample, true);
    const mergedJobs = mergeDemoJobs(
      [{ ...SEEDED_DEMO_JOBS[0], id: "00000000-0000-4000-8000-000000000301" }],
      listDemoJobsForCustomer(),
    );
    assert.equal(mergedJobs.some((job) => job.title === "Sample — Switchboard upgrade in Bondi"), true);
    assert.equal(mergedJobs[0]?.region, "Sydney");
    assert.equal(mergedJobs.some((job) => job.status === "Booked" || job.status === "In Progress" || job.status === "Completed"), true);
    const tradieLeads = mergeDemoJobs([], listDemoJobsForAreas(["Sydney", "Central Coast"]), ["Sydney", "Central Coast"], {
      leadsOnly: true,
    });
    assert.equal(tradieLeads.length > 0, true);
    assert.equal(
      tradieLeads.every((job) => job.status === "Open" || job.status === "Quoted"),
      true,
    );
    assert.equal(
      tradieLeads.some((job) => job.title === "Sample — Ducted air service" || job.title === "Sample — Roof leak after storms" || job.title === "Sample — Interior repaint of apartment"),
      false,
    );
    const mergedTradies = mergeDemoTradies([
      { ...DEMO_TRADIES[0], id: "00000000-0000-4000-8000-000000000202", business_name: "Sample — Harbour Spark Electrical" },
    ]);
    assert.equal(mergedTradies.some((tradie) => tradie.business_name === "Sample — Harbour Spark Electrical"), true);
    assert.equal(mergedTradies.filter((tradie) => tradie.business_name.includes("Harbour Spark Electrical")).length, 1);
    assert.match(jobsApi, /user\.is_demo/);
    assert.match(jobsApi, /listDemoSampleJobs/);
    assert.match(jobsApi, /mergeDemoJobs/);
    assert.match(dashboard, /DemoCustomerHub/);
    assert.match(dashboard, /demoTradieFeedTitle/);
    assert.match(customerHub, /\/demo\/tradies/);
    assert.match(demoTradies, /listDemoTradies/);
    assert.match(demoTradies, /SampleBadge/);
    assert.match(demoTradies, /user\?\.is_demo/);
    assert.match(demoTradieProfile, /user\?\.is_demo/);
    assert.match(demoJob, /user\?\.is_demo/);
    assert.match(demoJob, /SampleBadge/);
  });

  it("translates demo provider copy in every language", () => {
    const keys = ["demoProvidersTitle", "demoProvidersLead", "demoViewProvider"] as const;
    assert.equal(LOCALES.length, 24);
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        assert.equal(typeof dictionary[key], "string");
        assert.ok(dictionary[key].length > 0, `${locale.code} missing ${key}`);
        if (locale.code !== "en") {
          assert.notEqual(dictionary[key], en[key], `${locale.code} still English for ${key}`);
        }
      }
    }
  });
});
