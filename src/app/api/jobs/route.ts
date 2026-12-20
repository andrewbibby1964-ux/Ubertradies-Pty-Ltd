import { withRole, withUser, readJson } from "@/lib/api";
import { isActiveRegion, isTradeSlug } from "@/lib/constants";
import { sql, sqlOne } from "@/lib/db";
import { listJobsForCustomer, listJobsForTradie, listOpenJobs } from "@/lib/queries";
import { getTradieByUserId } from "@/lib/queries";
import { cleanMultiline, cleanText, jsonError, jsonOk, optionalNumber } from "@/lib/validate";
import type { Job } from "@/lib/types";

export async function GET(request: Request) {
  return withUser(async (user) => {
    const url = new URL(request.url);
    if (user.role === "customer") {
      return jsonOk({ jobs: await listJobsForCustomer(user.id) });
    }
    if (user.role === "tradie") {
      const profile = await getTradieByUserId(user.id);
      if (!profile) return jsonOk({ jobs: [], profile: null });
      const jobs = await listOpenJobs({
        trade: url.searchParams.get("trade") || undefined,
        region: url.searchParams.get("region") || undefined,
        matchingTradieId: profile.id,
      });
      return jsonOk({ jobs, quotedJobs: await listJobsForTradie(profile.id), profile });
    }
    const jobs = await sql<Job>(
      `select j.*, u.name as customer_name,
              (select count(*)::int from quotes q where q.job_id = j.id) as quote_count
       from jobs j join users u on u.id = j.customer_id
       order by j.updated_at desc limit 100`,
    );
    return jsonOk({ jobs });
  });
}

export async function POST(request: Request) {
  return withRole(["customer"], async (user) => {
    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");
    const title = cleanText(body.title, 120);
    const trade = typeof body.trade === "string" ? body.trade : "";
    const suburb = cleanText(body.suburb, 80);
    const region = typeof body.region === "string" ? body.region : "";
    const description = cleanMultiline(body.description, 4000);
    const urgency = body.urgency === "urgent" || body.urgency === "this_week" ? body.urgency : "flexible";
    const budgetMin = optionalNumber(body.budgetMin);
    const budgetMax = optionalNumber(body.budgetMax);

    if (!title || !isTradeSlug(trade) || !suburb || !isActiveRegion(region) || description.length < 20) {
      return jsonError(
        "Title, trade, suburb, an Australian region, and a description of at least 20 characters are required. Cross-border regions stay deferred.",
      );
    }

    const job = await sqlOne<Job>(
      `insert into jobs (customer_id, title, trade_slug, suburb, region, description, budget_min, budget_max, urgency, is_sample)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       returning *`,
      [user.id, title, trade, suburb, region, description, budgetMin, budgetMax, urgency, user.is_demo],
    );
    return jsonOk({ job }, 201);
  });
}
