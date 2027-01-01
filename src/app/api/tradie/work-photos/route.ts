import { rateLimit, withRole } from "@/lib/api";
import { sqlOne, withTransaction } from "@/lib/db";
import { MAX_UPLOAD_PHOTO_BYTES, processUploadedPhoto } from "@/lib/image-process";
import { countTradieWorkPairs, getTradieByUserId, listTradieWorkPairs } from "@/lib/queries";
import { cleanText, isUuid, jsonError, jsonOk } from "@/lib/validate";
import { MAX_WORK_PAIRS, publicWorkCaption } from "@/lib/work-photos";

export async function GET() {
  return withRole(["tradie"], async (user) => {
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Save the provider profile before adding work photos.", 400);
    return jsonOk({ pairs: await listTradieWorkPairs(profile.id, false) });
  });
}

export async function POST(request: Request) {
  return withRole(["tradie"], async (user) => {
    if (user.is_demo) return jsonError("Demo accounts cannot publish work photos.", 403);
    if (!(await rateLimit(`work-photo:${user.id}`, 8, 10 * 60 * 1000))) {
      return jsonError("Too many photo uploads. Try again later.", 429);
    }
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Save the provider profile before adding work photos.", 400);
    if ((await countTradieWorkPairs(profile.id)) >= MAX_WORK_PAIRS) {
      return jsonError(`You can show up to ${MAX_WORK_PAIRS} before and after pairs.`);
    }
    const form = await request.formData().catch(() => null);
    if (!form) return jsonError("Choose a before photo and an after photo.");
    const before = form.get("before");
    const after = form.get("after");
    if (!(before instanceof File) || !(after instanceof File)) {
      return jsonError("Choose a before photo and an after photo.");
    }
    if (before.size > MAX_UPLOAD_PHOTO_BYTES || after.size > MAX_UPLOAD_PHOTO_BYTES) {
      return jsonError("Each photo must be a JPEG, PNG, or WebP image under 12 MB.");
    }
    const beforeProcessed = await processUploadedPhoto(new Uint8Array(await before.arrayBuffer()));
    if ("error" in beforeProcessed) return jsonError(beforeProcessed.error);
    const afterProcessed = await processUploadedPhoto(new Uint8Array(await after.arrayBuffer()));
    if ("error" in afterProcessed) return jsonError(afterProcessed.error);
    const caption = publicWorkCaption(cleanText(form.get("caption"), 160));

    const pair = await withTransaction(async (query) => {
      const created = await query<{ id: string }>(
        `insert into tradie_work_pairs (tradie_id, caption, status)
         values ($1, $2, 'approved')
         returning id`,
        [profile.id, caption],
      );
      const pairId = created[0]?.id;
      if (!pairId) return null;
      await query(
        `insert into tradie_work_photos (pair_id, kind, content_type, image_bytes)
         values ($1, 'before', $2, $3), ($1, 'after', $4, $5)`,
        [pairId, beforeProcessed.contentType, beforeProcessed.bytes, afterProcessed.contentType, afterProcessed.bytes],
      );
      return pairId;
    });
    if (!pair) return jsonError("Could not save those work photos.", 500);
    return jsonOk({ pairs: await listTradieWorkPairs(profile.id, false), id: pair }, 201);
  });
}

export async function DELETE(request: Request) {
  return withRole(["tradie"], async (user) => {
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Save the provider profile before changing work photos.", 400);
    const url = new URL(request.url);
    const id = url.searchParams.get("id") ?? "";
    if (!isUuid(id)) return jsonError("Those work photos were not found.", 404);
    const row = await sqlOne<{ id: string }>(
      `delete from tradie_work_pairs where id = $1 and tradie_id = $2 returning id`,
      [id, profile.id],
    );
    if (!row) return jsonError("Those work photos were not found.", 404);
    return jsonOk({ pairs: await listTradieWorkPairs(profile.id, false) });
  });
}
