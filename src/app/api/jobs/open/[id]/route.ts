import { getJob, jobCustomerIsDemo } from "@/lib/queries";
import { isPublicOpenJob, toPublicJob } from "@/lib/public-jobs";
import { jsonError, jsonOk } from "@/lib/validate";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const job = await getJob(id);
  if (!job || !isPublicOpenJob(job) || (await jobCustomerIsDemo(job.id))) {
    return jsonError("This job is not open.", 404);
  }
  return jsonOk({ job: toPublicJob(job) });
}
