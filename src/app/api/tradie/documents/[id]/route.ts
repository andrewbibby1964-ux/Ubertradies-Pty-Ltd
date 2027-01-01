import { getCurrentUser } from "@/lib/auth";
import { sqlOne } from "@/lib/db";
import { isOperator } from "@/lib/operator";
import { getTradieByUserId } from "@/lib/queries";
import { contentDisposition } from "@/lib/tradie-documents";
import { isUuid, jsonError } from "@/lib/validate";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!isUuid(id)) return jsonError("Document not found", 404);
  const row = await sqlOne<{
    tradie_id: string;
    content_type: string;
    file_bytes: Buffer;
    file_name: string;
  }>(`select tradie_id, content_type, file_bytes, file_name from tradie_documents where id = $1`, [id]);
  if (!row) return jsonError("Document not found", 404);
  const operator = await isOperator(request);
  const user = await getCurrentUser(request);
  const profile = user?.role === "tradie" ? await getTradieByUserId(user.id) : null;
  if (!operator && profile?.id !== row.tradie_id) {
    return jsonError(user || operator ? "You do not have access to this action" : "Sign in required", user || operator ? 403 : 401);
  }
  return new Response(new Uint8Array(row.file_bytes), {
    headers: {
      "content-type": row.content_type,
      "content-disposition": contentDisposition(row.file_name),
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
