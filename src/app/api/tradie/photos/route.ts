import { rateLimit, rejectOversizedBody, withRole } from "@/lib/api";
import { sqlOne } from "@/lib/db";
import { MAX_UPLOAD_PHOTO_BYTES, processUploadedPhoto } from "@/lib/image-process";
import { MAX_TRADIE_PHOTOS } from "@/lib/photos";
import { countTradiePhotos, getTradieByUserId, listTradiePhotos } from "@/lib/queries";
import { jsonError, jsonOk } from "@/lib/validate";
import { sanitizeWorkCaption } from "@/lib/work-photos";

export async function GET() {
  return withRole(["tradie"], async (user) => {
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Save the provider profile before adding job photos.", 400);
    return jsonOk({ photos: await listTradiePhotos(profile.id) });
  });
}

export async function POST(request: Request) {
  return withRole(["tradie"], async (user) => {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`tradie-photo:${user.id}`, 12, 10 * 60 * 1000))) {
      return jsonError("Too many photo uploads. Try again later.", 429);
    }
    if (!(await rateLimit(`tradie-photo-ip:${ip}`, 20, 10 * 60 * 1000))) {
      return jsonError("Too many photo uploads. Try again later.", 429);
    }
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Save the provider profile before adding job photos.", 400);
    const oversized = rejectOversizedBody(request);
    if (oversized) return oversized;
    const form = await request.formData().catch(() => null);
    if (!form) return jsonError("Choose a photo of your work to upload.");
    const file = form.get("photo");
    if (!(file instanceof File)) return jsonError("Choose a photo of your work to upload.");
    if (file.size <= 0 || file.size > MAX_UPLOAD_PHOTO_BYTES) {
      return jsonError("Each job photo must be a JPEG, PNG, or WebP image under 12 MB.");
    }
    const processed = await processUploadedPhoto(new Uint8Array(await file.arrayBuffer()));
    if ("error" in processed) return jsonError(processed.error);
    const existing = await countTradiePhotos(profile.id);
    if (existing >= MAX_TRADIE_PHOTOS) {
      return jsonError(`You can show up to ${MAX_TRADIE_PHOTOS} job photos on the listing.`);
    }
    const caption = sanitizeWorkCaption(form.get("caption"), 160);
    const row = await sqlOne<{ id: string }>(
      `insert into tradie_photos (tradie_id, caption, content_type, image_bytes)
       values ($1, $2, $3, $4)
       returning id`,
      [profile.id, caption, processed.contentType, processed.bytes],
    );
    if (!row) return jsonError("Could not save that job photo.", 500);
    return jsonOk({ photos: await listTradiePhotos(profile.id), id: row.id }, 201);
  });
}
