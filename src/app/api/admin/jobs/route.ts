import { withOperator } from "@/lib/api";
import { sql } from "@/lib/db";
import { jsonOk } from "@/lib/validate";
import type { Job } from "@/lib/types";

export async function GET(request: Request) {
  return withOperator(request, async () => {
    const jobs = await sql<Job>(
      `select j.*, u.name as customer_name,
              (select count(*)::int from quotes q where q.job_id = j.id) as quote_count
       from jobs j join users u on u.id = j.customer_id
       order by j.updated_at desc
       limit 100`,
    );
    return jsonOk({ jobs });
  });
}
