import { withRole } from "@/lib/api";
import { sqlOne } from "@/lib/db";
import { MAX_TRADIE_PHOTO_BYTES, MAX_TRADIE_PHOTOS, detectPhotoType } from "@/lib/photos";
import { countTradiePhotos, getTradieByUserId, listTradiePhotos } from "@/lib/queries";
import { cleanText, jsonError, jsonOk } from "@/lib/validate";

export async function GET() {
  return withRole(["tradie"], async (user) => {
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Save the provider profile before adding job photos.", 400);
    return jsonOk({ photos: await listTradiePhotos(profile.id) });
  });
}

export async function POST(request: Request) {
  return withRole(["tradie"], async (user) => {
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Save the provider profile before adding job photos.", 400);
    const form = await request.formData().catch(() => null);
    if (!form) return jsonError("Choose a photo of your work to upload.");
    const file = form.get("photo");
    if (!(file instanceof File)) return jsonError("Choose a photo of your work to upload.");
    if (file.size <= 0 || file.size > MAX_TRADIE_PHOTO_BYTES) {
      return jsonError("Each job photo must be a JPEG, PNG, or WebP image under 2 MB.");
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const contentType = detectPhotoType(bytes);
    if (!contentType) return jsonError("Each job photo must be a JPEG, PNG, or WebP image under 2 MB.");
    const existing = await countTradiePhotos(profile.id);
    if (existing >= MAX_TRADIE_PHOTOS) {
      return jsonError(`You can show up to ${MAX_TRADIE_PHOTOS} job photos on the listing.`);
    }
    const caption = cleanText(form.get("caption"), 160);
    const row = await sqlOne<{ id: string }>(
      `insert into tradie_photos (tradie_id, caption, content_type, image_bytes)
       values ($1, $2, $3, $4)
       returning id`,
      [profile.id, caption, contentType, Buffer.from(bytes)],
    );
    if (!row) return jsonError("Could not save that job photo.", 500);
    return jsonOk({ photos: await listTradiePhotos(profile.id), id: row.id }, 201);
  });
}
