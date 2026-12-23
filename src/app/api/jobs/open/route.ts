import { isLiveCountry, isTradeSlug } from "@/lib/constants";
import { listOpenJobs } from "@/lib/queries";
import { toPublicJob } from "@/lib/public-jobs";
import { jsonOk } from "@/lib/validate";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const trade = url.searchParams.get("trade") || "";
  const country = url.searchParams.get("country") || "";
  const jobs = await listOpenJobs({
    trade: isTradeSlug(trade) ? trade : undefined,
    country: country && isLiveCountry(country) ? country : undefined,
  });
  return jsonOk({ jobs: jobs.map(toPublicJob) });
}
