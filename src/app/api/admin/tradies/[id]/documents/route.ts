import { withOperator } from "@/lib/api";
import { loadReview } from "@/lib/credential-checks";
import { withTransaction } from "@/lib/db";
import { isUuid, jsonError, jsonOk } from "@/lib/validate";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  return withOperator(request, async () => {
    const { id } = await context.params;
    if (!isUuid(id)) return jsonError("Tradie not found", 404);
    const review = await withTransaction((query) => loadReview(query, id));
    return review ? jsonOk(review) : jsonError("Tradie not found", 404);
  });
}
