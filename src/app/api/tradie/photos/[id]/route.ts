import { withRole } from "@/lib/api";
import { sql, sqlOne } from "@/lib/db";
import { detectPhotoType } from "@/lib/photos";
import { getTradieByUserId, listTradiePhotos } from "@/lib/queries";
import { isUuid, jsonError, jsonOk } from "@/lib/validate";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  return withRole(["tradie"], async (user) => {
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Provider profile not found.", 404);
    const { id } = await context.params;
    if (!isUuid(id)) return new Response("Photo not found", { status: 404 });
    const photo = await sqlOne<{ content_type: string; image_bytes: Uint8Array | Buffer }>(
      `select content_type, image_bytes from tradie_photos where id = $1 and tradie_id = $2`,
      [id, profile.id],
    );
    if (!photo) return new Response("Photo not found", { status: 404 });
    const bytes = photo.image_bytes instanceof Uint8Array ? photo.image_bytes : new Uint8Array(photo.image_bytes);
    const contentType = detectPhotoType(bytes);
    if (!contentType) return new Response("Photo not found", { status: 404 });
    return new Response(Buffer.from(bytes), {
      headers: {
        "content-type": contentType,
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff",
      },
    });
  });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  return withRole(["tradie"], async (user) => {
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Provider profile not found.", 404);
    const { id } = await context.params;
    if (!isUuid(id)) return jsonError("Photo not found.", 404);
    const photo = await sqlOne<{ pair_id: string | null }>(
      `select pair_id from tradie_photos where id = $1 and tradie_id = $2`,
      [id, profile.id],
    );
    if (!photo) return jsonError("Photo not found.", 404);
    if (photo.pair_id) {
      return jsonError("Remove the before and after pair instead of a single paired photo.", 409);
    }
    await sql("delete from tradie_photos where id = $1 and tradie_id = $2 and pair_id is null", [id, profile.id]);
    return jsonOk({ photos: await listTradiePhotos(profile.id) });
  });
}
