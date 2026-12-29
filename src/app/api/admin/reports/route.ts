import { withOperator, readJson } from "@/lib/api";
import { isReportStatus } from "@/lib/account-reports";
import { sql, sqlOne } from "@/lib/db";
import { cleanMultiline, jsonError, jsonOk } from "@/lib/validate";

export async function GET(request: Request) {
  return withOperator(request, async () => {
    const reports = await sql<{
      id: string;
      reason: string;
      details: string;
      status: string;
      reporter_email: string | null;
      operator_note: string;
      created_at: string;
      business_name: string;
      tradie_id: string;
    }>(
      `select r.id, r.reason, r.details, r.status, r.reporter_email, r.operator_note,
              r.created_at::text as created_at, p.business_name, p.id as tradie_id
       from account_reports r
       join tradie_profiles p on p.id = r.reported_tradie_id
       order by r.created_at desc
       limit 50`,
    );
    return jsonOk({ reports });
  });
}

export async function PATCH(request: Request) {
  return withOperator(request, async () => {
    const body = await readJson(request);
    const id = typeof body?.id === "string" ? body.id : "";
    const status = typeof body?.status === "string" ? body.status : "";
    if (!id || !isReportStatus(status)) return jsonError("Choose a report and a valid status.");
    const note = cleanMultiline(body?.operatorNote, 2000);
    const updated = await sqlOne(
      `update account_reports
       set status = $2, operator_note = $3, updated_at = now()
       where id = $1
       returning id, status`,
      [id, status, note],
    );
    if (!updated) return jsonError("Report not found", 404);
    return jsonOk({ report: updated });
  });
}
