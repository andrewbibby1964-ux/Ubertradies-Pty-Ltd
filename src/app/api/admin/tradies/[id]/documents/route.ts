import { withOperator } from "@/lib/api";
import { sql } from "@/lib/db";
import { isUuid, jsonError, jsonOk } from "@/lib/validate";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  return withOperator(request, async () => {
    const { id } = await context.params;
    if (!isUuid(id)) return jsonError("Tradie not found", 404);
    const documents = await sql<{
      id: string;
      kind: string;
      file_name: string;
      expiry_date: string | null;
      review_status: string;
    }>(
      `select id, kind, file_name, expiry_date::text as expiry_date, review_status
       from tradie_documents
       where tradie_id = $1
       order by created_at desc`,
      [id],
    );
    return jsonOk({ documents });
  });
}
