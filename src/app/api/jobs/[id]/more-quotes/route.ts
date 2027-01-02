import { withUser } from "@/lib/api";
import { customerQuoteLimitCopy, DEFAULT_MAX_QUOTES, quotePlacesRemaining } from "@/lib/contact";
import { toMemberJob } from "@/lib/public-jobs";
import { getJob } from "@/lib/queries";
import { raiseJobQuoteLimit } from "@/lib/quote-limit";
import { jsonError, jsonOk } from "@/lib/validate";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  return withUser(async (user) => {
    const { id } = await context.params;
    const job = await getJob(id);
    if (!job) return jsonError("Job not found", 404);
    if (job.customer_id !== user.id) {
      return jsonError("Only the customer who posted this job can ask for more quotes.", 403);
    }
    const result = await raiseJobQuoteLimit({ job, customerId: user.id });
    if ("error" in result) return jsonError(result.error, result.status);
    const maxQuotes = result.job.max_quotes ?? DEFAULT_MAX_QUOTES;
    return jsonOk({
      job: toMemberJob(result.job),
      quotePlacesRemaining: quotePlacesRemaining(maxQuotes, result.job.quote_count),
      customerQuoteLimitCopy: customerQuoteLimitCopy(maxQuotes, result.job.quote_count),
    });
  });
}
