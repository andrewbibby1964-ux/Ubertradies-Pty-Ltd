import { withRole } from "@/lib/api";
import { sql } from "@/lib/db";
import { getTradieByUserId, listTradiePhotos } from "@/lib/queries";
import { isUuid, jsonError, jsonOk } from "@/lib/validate";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  return withRole(["tradie"], async (user) => {
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Provider profile not found.", 404);
    const { id } = await context.params;
    if (!isUuid(id)) return jsonError("Photo not found.", 404);
    await sql("delete from tradie_photos where id = $1 and tradie_id = $2", [id, profile.id]);
    return jsonOk({ photos: await listTradiePhotos(profile.id) });
  });
}
