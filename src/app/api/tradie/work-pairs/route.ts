import { rateLimit, withRole } from "@/lib/api";
import { withTransaction } from "@/lib/db";
import { MAX_UPLOAD_PHOTO_BYTES, processUploadedPhoto } from "@/lib/image-process";
import { MAX_TRADIE_PHOTOS } from "@/lib/photos";
import { countAllTradiePhotos, getTradieByUserId } from "@/lib/queries";
import { jsonError, jsonOk } from "@/lib/validate";
import { countWorkPairs, listWorkPairsForTradie } from "@/lib/work-photo-store";
import { MAX_WORK_PAIRS, sanitizeWorkCaption } from "@/lib/work-photos";

async function readPhoto(form: FormData, key: string) {
  const file = form.get(key);
  if (!(file instanceof File)) return { error: "Choose a before photo and an after photo." };
  if (file.size <= 0 || file.size > MAX_UPLOAD_PHOTO_BYTES) {
    return { error: "Each job photo must be a JPEG, PNG, or WebP image under 12 MB." };
  }
  const processed = await processUploadedPhoto(new Uint8Array(await file.arrayBuffer()));
  if ("error" in processed) return processed;
  return processed;
}

export async function GET() {
  return withRole(["tradie"], async (user) => {
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Save the provider profile before adding job photos.", 400);
    return jsonOk({ pairs: await listWorkPairsForTradie(profile.id, true) });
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
    if (user.is_demo) return jsonError("Demo accounts cannot publish before and after photos.", 403);
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Save the provider profile before adding job photos.", 400);
    if (profile.is_sample) return jsonError("Sample listings cannot publish before and after photos.", 403);
    const form = await request.formData().catch(() => null);
    if (!form) return jsonError("Choose a before photo and an after photo.");
    if ((await countWorkPairs(profile.id)) >= MAX_WORK_PAIRS) {
      return jsonError(`You can show up to ${MAX_WORK_PAIRS} before and after pairs on the listing.`);
    }
    if ((await countAllTradiePhotos(profile.id)) + 2 > MAX_TRADIE_PHOTOS + MAX_WORK_PAIRS * 2) {
      return jsonError(`You can show up to ${MAX_TRADIE_PHOTOS} gallery photos and ${MAX_WORK_PAIRS} before and after pairs.`);
    }
    const before = await readPhoto(form, "before");
    if ("error" in before) return jsonError(before.error);
    const after = await readPhoto(form, "after");
    if ("error" in after) return jsonError(after.error);
    const caption = sanitizeWorkCaption(form.get("caption"), 160);

    const pair = await withTransaction(async (query) => {
      const beforeRow = await query<{ id: string }>(
        `insert into tradie_photos (tradie_id, caption, content_type, image_bytes, photo_role)
         values ($1, $2, $3, $4, 'before')
         returning id`,
        [profile.id, caption, before.contentType, before.bytes],
      );
      const afterRow = await query<{ id: string }>(
        `insert into tradie_photos (tradie_id, caption, content_type, image_bytes, photo_role)
         values ($1, $2, $3, $4, 'after')
         returning id`,
        [profile.id, caption, after.contentType, after.bytes],
      );
      if (!beforeRow[0] || !afterRow[0]) return null;
      const pairRow = await query<{ id: string }>(
        `insert into tradie_work_pairs (tradie_id, caption, before_photo_id, after_photo_id, moderation_status)
         values ($1, $2, $3, $4, 'approved')
         returning id`,
        [profile.id, caption, beforeRow[0].id, afterRow[0].id],
      );
      if (!pairRow[0]) return null;
      await query(`update tradie_photos set pair_id = $1 where id = $2 or id = $3`, [
        pairRow[0].id,
        beforeRow[0].id,
        afterRow[0].id,
      ]);
      return pairRow[0];
    });
    if (!pair) return jsonError("Could not save that before and after pair.", 500);
    return jsonOk({ pairs: await listWorkPairsForTradie(profile.id, true), id: pair.id }, 201);
  });
}
