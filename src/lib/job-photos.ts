import { hasLeadUnlock } from "./credit-ledger";
import { canAccessJob, getJob, getTradieByUserId } from "./queries";
import { sql, sqlOne } from "./db";
import type { Job } from "./types";

export const MAX_JOB_PHOTOS = 6;

export type JobPhotoMeta = {
  id: string;
  job_id: string;
  caption: string;
  content_type: string;
  created_at: string;
};

export async function listJobPhotos(jobId: string): Promise<JobPhotoMeta[]> {
  return sql<JobPhotoMeta>(
    `select id, job_id, caption, content_type, created_at::text as created_at
     from job_photos where job_id = $1 order by created_at`,
    [jobId],
  );
}

export async function countJobPhotos(jobId: string): Promise<number> {
  const row = await sqlOne<{ n: string }>(`select count(*)::text as n from job_photos where job_id = $1`, [jobId]);
  return Number(row?.n ?? 0);
}

export async function viewerCanSeeJobPhotos(input: {
  job: Job;
  userId: string;
  role: string;
}): Promise<boolean> {
  if (input.role === "admin" || input.job.customer_id === input.userId) return true;
  if (input.role !== "tradie") return false;
  const profile = await getTradieByUserId(input.userId);
  if (!profile) return false;
  if (!(await canAccessJob(input.job, input.userId, input.role, profile.id))) return false;
  const quoted = await sqlOne<{ id: string }>(`select id from quotes where job_id = $1 and tradie_id = $2`, [
    input.job.id,
    profile.id,
  ]);
  if (quoted) return true;
  return hasLeadUnlock(input.job.id, input.userId);
}

export async function getJobPhotoFile(photoId: string): Promise<{
  job_id: string;
  content_type: string;
  image_bytes: Uint8Array;
} | null> {
  const row = await sqlOne<{
    job_id: string;
    content_type: string;
    image_bytes: Uint8Array | Buffer;
  }>(`select job_id, content_type, image_bytes from job_photos where id = $1`, [photoId]);
  if (!row) return null;
  const bytes = row.image_bytes instanceof Uint8Array ? row.image_bytes : new Uint8Array(row.image_bytes);
  return { job_id: row.job_id, content_type: row.content_type, image_bytes: bytes };
}

export async function loadJobForPhotoAccess(jobId: string): Promise<Job | null> {
  return getJob(jobId);
}
