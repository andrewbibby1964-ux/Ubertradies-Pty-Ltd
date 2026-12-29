import { getCurrentUser } from "@/lib/auth";
import { isOperator } from "@/lib/operator";
import { getJobPhotoFile, loadJobForPhotoAccess, viewerCanSeeJobPhotos } from "@/lib/job-photos";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const photo = await getJobPhotoFile(id);
  if (!photo) return new Response("Photo not found", { status: 404 });
  const job = await loadJobForPhotoAccess(photo.job_id);
  if (!job) return new Response("Photo not found", { status: 404 });
  const user = await getCurrentUser();
  const operator = await isOperator(request);
  if (!operator) {
    if (!user) return new Response("Photo not found", { status: 404 });
    if (!(await viewerCanSeeJobPhotos({ job, userId: user.id, role: user.role }))) {
      return new Response("Photo not found", { status: 404 });
    }
  }
  return new Response(Buffer.from(photo.image_bytes), {
    headers: {
      "content-type": photo.content_type,
      "cache-control": "private, max-age=300",
      "x-content-type-options": "nosniff",
    },
  });
}
