import { withRole } from "@/lib/api";
import { withTransaction } from "@/lib/db";
import { getTradieByUserId } from "@/lib/queries";
import { isUuid, jsonError, jsonOk } from "@/lib/validate";
import { getWorkPairForTradie, listWorkPairsForTradie } from "@/lib/work-photo-store";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  return withRole(["tradie"], async (user) => {
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Provider profile not found.", 404);
    const { id } = await context.params;
    if (!isUuid(id)) return jsonError("Photo pair not found.", 404);
    const pair = await getWorkPairForTradie(id, profile.id);
    if (!pair) return jsonError("Photo pair not found.", 404);
    await withTransaction(async (query) => {
      await query("delete from tradie_work_pairs where id = $1 and tradie_id = $2", [id, profile.id]);
      await query("delete from tradie_photos where tradie_id = $1 and (id = $2 or id = $3)", [
        profile.id,
        pair.before_photo_id,
        pair.after_photo_id,
      ]);
    });
    return jsonOk({ pairs: await listWorkPairsForTradie(profile.id, true) });
  });
}
