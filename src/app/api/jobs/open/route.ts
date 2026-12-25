import { isLiveCountry, isTradeSlug } from "@/lib/constants";
import { listOpenJobs } from "@/lib/queries";
import { toPublicJob } from "@/lib/public-jobs";
import { jsonOk } from "@/lib/validate";

function cleanRegion(value: string | null): string | undefined {
  const region = value?.trim() ?? "";
  if (!region || region.length > 80) return undefined;
  return region;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const trade = url.searchParams.get("trade") || "";
  const country = url.searchParams.get("country") || "";
  const jobs = await listOpenJobs({
    trade: isTradeSlug(trade) ? trade : undefined,
    country: country && isLiveCountry(country) ? country : undefined,
    region: cleanRegion(url.searchParams.get("region")),
  });
  return jsonOk({ jobs: jobs.map(toPublicJob) });
}
