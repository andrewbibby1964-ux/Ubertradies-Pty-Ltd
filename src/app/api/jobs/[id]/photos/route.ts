import { rateLimit, rejectOversizedBody, withUser } from "@/lib/api";
import { sqlOne } from "@/lib/db";
import { processUploadedPhoto, MAX_UPLOAD_PHOTO_BYTES } from "@/lib/image-process";
import { countJobPhotos, listJobPhotos, MAX_JOB_PHOTOS, viewerCanSeeJobPhotos } from "@/lib/job-photos";
import { getJob } from "@/lib/queries";
import { cleanText, jsonError, jsonOk } from "@/lib/validate";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  return withUser(async (user) => {
    const { id } = await context.params;
    const job = await getJob(id);
    if (!job) return jsonError("Job not found", 404);
    if (!(await viewerCanSeeJobPhotos({ job, userId: user.id, role: user.role }))) {
      return jsonError("You do not have access to this job", 403);
    }
    return jsonOk({ photos: await listJobPhotos(job.id) });
  });
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return withUser(async (user) => {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`job-photo:${user.id}`, 12, 10 * 60 * 1000))) {
      return jsonError("Too many photo uploads. Try again later.", 429);
    }
    if (!(await rateLimit(`job-photo-ip:${ip}`, 20, 10 * 60 * 1000))) {
      return jsonError("Too many photo uploads. Try again later.", 429);
    }
    const { id } = await context.params;
    const job = await getJob(id);
    if (!job) return jsonError("Job not found", 404);
    if (job.customer_id !== user.id && user.role !== "admin") {
      return jsonError("Only the customer who posted this job can add photos.", 403);
    }
    const oversized = rejectOversizedBody(request);
    if (oversized) return oversized;
    const form = await request.formData().catch(() => null);
    if (!form) return jsonError("Choose a JPEG, PNG, or WebP photo.");
    const file = form.get("photo");
    if (!(file instanceof File)) return jsonError("Choose a JPEG, PNG, or WebP photo.");
    if (file.size <= 0 || file.size > MAX_UPLOAD_PHOTO_BYTES) {
      return jsonError("Each photo must be a JPEG, PNG, or WebP image under 12 MB.");
    }
    if ((await countJobPhotos(job.id)) >= MAX_JOB_PHOTOS) {
      return jsonError(`You can add up to ${MAX_JOB_PHOTOS} photos to a job.`);
    }
    const processed = await processUploadedPhoto(new Uint8Array(await file.arrayBuffer()));
    if ("error" in processed) return jsonError(processed.error);
    const caption = cleanText(form.get("caption"), 160);
    const row = await sqlOne<{ id: string }>(
      `insert into job_photos (job_id, uploaded_by, caption, content_type, image_bytes)
       values ($1, $2, $3, $4, $5)
       returning id`,
      [job.id, user.id, caption, processed.contentType, processed.bytes],
    );
    if (!row) return jsonError("Could not save that job photo.", 500);
    return jsonOk({ photos: await listJobPhotos(job.id), id: row.id }, 201);
  });
}
