import { withUser, readJson } from "@/lib/api";
import { sqlOne } from "@/lib/db";
import { isOperator } from "@/lib/operator";
import { getCreditBalance, hasLeadUnlock } from "@/lib/credit-ledger";
import { leadUnlockCredits } from "@/lib/credits";
import { getPaymentForJob } from "@/lib/payments";
import { stripeConfigured } from "@/lib/stripe";
import { canAccessJob, getJob, getReviewForJob, getTradieByUserId, listQuotesForJob } from "@/lib/queries";
import { jsonError, jsonOk } from "@/lib/validate";
import type { JobStatus } from "@/lib/constants";

function isOwnerPayment(userId: string, customerId: string): boolean {
  return userId === customerId;
}

const NEXT_STATUS: Record<string, JobStatus[]> = {
  Booked: ["In Progress"],
  "In Progress": ["Completed"],
};

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  if (await isOperator(request)) {
    const { id } = await context.params;
    const job = await getJob(id);
    if (!job) return jsonError("Job not found", 404);
    const quotes = await listQuotesForJob(job.id);
    const review = await getReviewForJob(job.id);
    const payment = await getPaymentForJob(job.id);
    return jsonOk({ job, quotes, review, profile: null, payment, stripeReady: stripeConfigured() });
  }
  return withUser(async (user) => {
    const { id } = await context.params;
    const job = await getJob(id);
    if (!job) return jsonError("Job not found", 404);
    const profile = user.role === "tradie" ? await getTradieByUserId(user.id) : null;
    if (!(await canAccessJob(job, user.id, user.role, profile?.id))) {
      return jsonError("You do not have access to this job", 403);
    }
    const quotes = await listQuotesForJob(job.id);
    const tradieView = user.role === "tradie" && job.customer_id !== user.id;
    const visibleQuotes = tradieView ? quotes.filter((quote) => quote.tradie_id === profile?.id) : quotes;
    if (tradieView) job.quote_count = undefined;
    const review = await getReviewForJob(job.id);
    const payment = isOwnerPayment(user.id, job.customer_id) || user.role === "admin" ? await getPaymentForJob(job.id) : null;
    const quoteIsSample = Boolean(job.is_sample || user.is_demo || profile?.is_sample);
    const unlockCredits = profile && !quoteIsSample ? leadUnlockCredits(profile.trades) : 0;
    const leadUnlocked = profile ? await hasLeadUnlock(job.id, user.id) : false;
    const creditBalance = user.is_demo ? null : await getCreditBalance(user.id);
    return jsonOk({
      job,
      quotes: visibleQuotes,
      review,
      profile,
      payment,
      stripeReady: stripeConfigured(),
      creditBalance,
      unlockCredits,
      leadUnlocked,
    });
  });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  return withUser(async (user) => {
    const { id } = await context.params;
    const job = await getJob(id);
    if (!job) return jsonError("Job not found", 404);
    const profile = user.role === "tradie" ? await getTradieByUserId(user.id) : null;
    const isOwner = job.customer_id === user.id;
    const isBookedTradie =
      !!profile &&
      !!job.booked_quote_id &&
      !!(await sqlOne("select id from quotes where id = $1 and tradie_id = $2", [job.booked_quote_id, profile.id]));
    if (!isOwner && !isBookedTradie && user.role !== "admin") {
      return jsonError("You cannot update this job", 403);
    }

    const body = await readJson(request);
    const next = typeof body?.status === "string" ? body.status : "";
    const allowed = NEXT_STATUS[job.status] ?? [];
    if (!allowed.includes(next as JobStatus)) {
      return jsonError("That status change is not allowed.");
    }
    const updated = await sqlOne(
      `update jobs set status = $1, updated_at = now() where id = $2 returning *`,
      [next, job.id],
    );
    return jsonOk({ job: updated });
  });
}
