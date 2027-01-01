import { CURRENT_STATUS } from "@/lib/credential-checks";
import { withOperator } from "@/lib/api";
import { sql } from "@/lib/db";
import { marketplaceCounts, marketplaceOutcomeCounts } from "@/lib/queries";
import { jsonOk } from "@/lib/validate";

export async function GET(request: Request) {
  return withOperator(request, async () => {
    const counts = await marketplaceCounts();
    const outcomes = await marketplaceOutcomeCounts();
    const byRegion = await sql<{ region: string; n: string }>(
      `select a.region, count(distinct p.id)::text as n
       from tradie_service_areas a
       join tradie_profiles p on p.id = a.tradie_id
       where p.listing_status = 'active'
       group by a.region
       order by count(distinct p.id) desc, a.region`,
    );
    const byStatus = await sql<{ verification_status: string; n: string }>(
      `select ${CURRENT_STATUS} as verification_status, count(*)::text as n
       from tradie_profiles p
       group by 1
       order by 1`,
    );
    const jobsByStatus = await sql<{ status: string; n: string }>(
      `select status, count(*)::text as n from jobs group by status order by status`,
    );
    return jsonOk({ counts, outcomes, byRegion, byStatus, jobsByStatus });
  });
}
