import { handleApiError, withRole } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { sqlOne, withTransaction } from "@/lib/db";
import { isOperator } from "@/lib/operator";
import { contentDisposition } from "@/lib/tradie-documents";
import { isUuid, jsonError, jsonOk } from "@/lib/validate";

const ALLOWED_TYPES = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: Context) {
  try {
    const operator = await isOperator(request);
    const user = operator ? null : await getCurrentUser(request);
    if (!operator && !user) return jsonError("Sign in required", 401);

    const { id } = await context.params;
    if (!isUuid(id) || (!operator && user?.role !== "tradie")) return jsonError("Document not found", 404);
    // Ownership is part of the query, so another provider's file is never read.
    const row = await sqlOne<{ content_type: string; file_bytes: Uint8Array; file_name: string }>(
      `select d.content_type, d.file_bytes, d.file_name
       from tradie_documents d
       join tradie_profiles p on p.id = d.tradie_id
       where d.id = $1 and ($2::boolean or p.user_id = $3::uuid)`,
      [id, operator, user?.id ?? null],
    );
    if (!row || !ALLOWED_TYPES.has(row.content_type)) return jsonError("Document not found", 404);
    return new Response(new Uint8Array(row.file_bytes), {
      headers: {
        "content-type": row.content_type,
        "content-disposition": contentDisposition(row.file_name),
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  return withRole(["tradie"], async (user) => {
    const { id } = await context.params;
    if (!isUuid(id)) return jsonError("Document not found", 404);
    const removed = await withTransaction(async (query) => {
      const profiles = await query<{ id: string }>(`select id from tradie_profiles where user_id = $1 for update`, [
        user.id,
      ]);
      if (!profiles[0]) return false;
      const rows = await query<{ kind: string }>(
        `delete from tradie_documents where id = $1 and tradie_id = $2 returning kind`,
        [id, profiles[0].id],
      );
      if (!rows[0]) return false;
      // A check needs evidence behind it, so removing the last file of a kind ends that check.
      await query(
        `update tradie_profiles p
         set licence_checked = licence_checked and $2 <> 'licence',
             insurance_checked = insurance_checked and $2 <> 'insurance',
             identity_checked = identity_checked and $2 <> 'identity',
             updated_at = now()
         where p.id = $1
           and not exists (select 1 from tradie_documents d where d.tradie_id = p.id and d.kind = $2)`,
        [profiles[0].id, rows[0].kind],
      );
      return true;
    });
    return removed ? jsonOk({ ok: true }) : jsonError("Document not found", 404);
  });
}
