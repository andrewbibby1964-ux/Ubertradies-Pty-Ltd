import { clientIp, rateLimit, readJson, TOO_MANY_REQUESTS, withUser } from "@/lib/api";
import { sql, sqlOne } from "@/lib/db";
import { isOperator } from "@/lib/operator";
import { getCreditBalance, hasBusinessAdvertising, hasLeadCreditPack, hasLeadUnlock, hasPaidCreditPack } from "@/lib/credit-ledger";
import {
  canOfferMoreQuotes,
  customerQuoteLimitCopy,
  DEFAULT_MAX_QUOTES,
  quoteLimitCopy,
  quotePlacesRemaining,
} from "@/lib/contact";
import { leadUnlockCreditsForJob, listingModelForTrades } from "@/lib/credits";
import { getPaymentForJob } from "@/lib/payments";
import { stripeConfigured } from "@/lib/stripe";
import { canAccessJob, getJob, getReviewForJob, getTradieByUserId, listDocumentsForJob, listQuotesForJob } from "@/lib/queries";
import { buildJobReviewState } from "@/lib/review-store";
import { loadCustomerContact, notifyCustomer } from "@/lib/customer-delivery";
import {
  confirmJobCompletion,
  disputeJobCompletion,
  finalizeTimedOutCompletion,
  jobPartiesAreLinked,
  requestJobCompletion,
} from "@/lib/job-completion";
import { CLOSED_JOB_STATUS, jobCanBeClosed, jobCanBeEdited, parseJobOwnerEdit } from "@/lib/job-owner";
import { redactPublicContactDetails, toMemberJob, toProviderJob } from "@/lib/public-jobs";
import { jsonError, jsonOk } from "@/lib/validate";
import type { JobStatus } from "@/lib/constants";

function isOwnerPayment(userId: string, customerId: string): boolean {
  return userId === customerId;
}

const NEXT_STATUS: Record<string, JobStatus[]> = {
  Booked: ["In Progress"],
  "In Progress": [],
};

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  if (await isOperator(request)) {
    const { id } = await context.params;
    const job = await getJob(id);
    if (!job) return jsonError("Job not found", 404);
    const quotes = await listQuotesForJob(job.id);
    const review = await getReviewForJob(job.id);
    const reviewState = await buildJobReviewState({
      job,
      viewerUserId: null,
      viewerRole: "admin",
      operator: true,
    });
    const payment = await getPaymentForJob(job.id);
    return jsonOk({ job, quotes, review, reviewState, profile: null, payment, stripeReady: stripeConfigured() });
  }
  return withUser(async (user) => {
    const { id } = await context.params;
    const loaded = await getJob(id);
    if (!loaded) return jsonError("Job not found", 404);
    const job = await finalizeTimedOutCompletion(loaded);
    const profile = user.role === "tradie" ? await getTradieByUserId(user.id) : null;
    if (!(await canAccessJob(job, user.id, user.role, profile?.id))) {
      return jsonError("You do not have access to this job", 403);
    }
    const quotes = await listQuotesForJob(job.id);
    const tradieView = user.role === "tradie" && job.customer_id !== user.id;
    const visibleQuotes = tradieView ? quotes.filter((quote) => quote.tradie_id === profile?.id) : quotes;
    if (tradieView && job.quote_count == null) job.quote_count = 0;
    const review = await getReviewForJob(job.id);
    const bookedTradie =
      Boolean(profile && job.booked_quote_id && visibleQuotes.some((quote) => quote.id === job.booked_quote_id));
    const reviewState = await buildJobReviewState({
      job,
      viewerUserId: user.id,
      viewerRole: user.role,
      tradieProfileId: bookedTradie ? profile?.id : null,
      operator: user.role === "admin",
    });
    const payment = isOwnerPayment(user.id, job.customer_id) || user.role === "admin" ? await getPaymentForJob(job.id) : null;
    const quoteIsSample = Boolean(job.is_sample || user.is_demo || profile?.is_sample);
    const advertising = profile && !quoteIsSample ? await hasBusinessAdvertising(user.id) : false;
    const holdsLeadCreditPack = profile && !quoteIsSample ? await hasLeadCreditPack(user.id) : false;
    const unlockCredits =
      profile && !quoteIsSample && !advertising
        ? leadUnlockCreditsForJob(profile.trades, job, undefined, holdsLeadCreditPack)
        : 0;
    const leadUnlocked = profile ? await hasLeadUnlock(job.id, user.id) : false;
    const creditBalance = user.is_demo ? null : await getCreditBalance(user.id);
    const paidPack = user.is_demo ? true : await hasPaidCreditPack(user.id);
    const bookedParty =
      job.status === "Booked" || job.status === "In Progress" || job.status === "Completed"
        ? job.customer_id === user.id ||
          Boolean(profile && job.booked_quote_id && visibleQuotes.some((quote) => quote.id === job.booked_quote_id))
        : false;
    const contactUnlocked = Boolean(user.is_demo || paidPack || leadUnlocked || bookedParty);
    if (!contactUnlocked) {
      job.customer_email = null;
      job.customer_phone = null;
      for (const quote of visibleQuotes) {
        quote.contact_email = null;
        quote.contact_phone = null;
        quote.scope_notes = redactPublicContactDetails(quote.scope_notes || "");
        if (quote.extra_fees_note) quote.extra_fees_note = redactPublicContactDetails(quote.extra_fees_note);
        if (quote.licence_insurance_note) quote.licence_insurance_note = redactPublicContactDetails(quote.licence_insurance_note);
      }
    }
    const maxQuotes = job.max_quotes ?? DEFAULT_MAX_QUOTES;
    const isOwner = job.customer_id === user.id;
    return jsonOk({
      job: tradieView ? toProviderJob(job, contactUnlocked) : toMemberJob(job),
      quotes: visibleQuotes,
      documents: await listDocumentsForJob(job.id),
      review,
      reviewState,
      profile,
      payment,
      stripeReady: stripeConfigured(),
      creditBalance,
      unlockCredits,
      advertising,
      listingModel: profile ? listingModelForTrades(profile.trades) : "trade",
      leadUnlocked,
      contactUnlocked,
      quoteLimitCopy: quoteLimitCopy(maxQuotes, job.quote_count),
      customerQuoteLimitCopy: isOwner ? customerQuoteLimitCopy(maxQuotes, job.quote_count) : null,
      quotePlacesRemaining: quotePlacesRemaining(maxQuotes, job.quote_count),
      canRequestMoreQuotes: isOwner && canOfferMoreQuotes({ status: job.status, maxQuotes, quoteCount: job.quote_count }),
    });
  });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  return withUser(async (user) => {
    const ip = clientIp(request);
    if (!(await rateLimit(`job-update:${user.id}`, 20, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (!(await rateLimit(`job-update-ip:${ip}`, 30, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    const { id } = await context.params;
    const loaded = await getJob(id);
    if (!loaded) return jsonError("Job not found", 404);
    const job = await finalizeTimedOutCompletion(loaded);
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
    const action = typeof body?.action === "string" ? body.action : "";
    if (action === "close" || (typeof body?.status === "string" && body.status === CLOSED_JOB_STATUS)) {
      if (!isOwner) return jsonError("Only the customer who posted this job can close it.", 403);
      if (!jobCanBeClosed(job.status)) return jsonError("This job can no longer be closed.");
      const updated = await sqlOne<typeof job>(
        `update jobs
         set status = $1, updated_at = now()
         where id = $2 and customer_id = $3 and status in ('Open', 'Quoted')
         returning *`,
        [CLOSED_JOB_STATUS, job.id, user.id],
      );
      if (!updated) return jsonError("This job can no longer be closed.");
      return jsonOk({ job: updated ? (isOwner ? toMemberJob(updated) : toProviderJob(updated, true)) : updated });
    }
    if (action === "edit") {
      if (!isOwner) return jsonError("Only the customer who posted this job can edit it.", 403);
      const quotes = await sql<{ n: string }>(`select count(*)::text as n from quotes where job_id = $1`, [job.id]);
      const quoteCount = Number(quotes[0]?.n ?? 0);
      if (!jobCanBeEdited(job.status, quoteCount)) {
        return jsonError("This job can only be edited before any quotes arrive.");
      }
      const parsed = parseJobOwnerEdit(body);
      if ("error" in parsed) return jsonError(parsed.error);
      const updated = await sqlOne<typeof job>(
        `update jobs
         set title = $1,
             description = $2,
             budget_min = $3,
             budget_max = $4,
             urgency = $5,
             updated_at = now()
         where id = $6 and customer_id = $7 and status = 'Open'
           and not exists (select 1 from quotes where job_id = $6)
         returning *`,
        [parsed.title, parsed.description, parsed.budgetMin, parsed.budgetMax, parsed.urgency, job.id, user.id],
      );
      if (!updated) return jsonError("This job can only be edited before any quotes arrive.");
      return jsonOk({ job: updated ? (isOwner ? toMemberJob(updated) : toProviderJob(updated, true)) : updated });
    }
    if (action === "request_completion") {
      if (!isBookedTradie) return jsonError("Only the booked provider can ask the customer to confirm completion.", 403);
      if (await jobPartiesAreLinked(job)) {
        return jsonError("Linked accounts cannot complete this job.", 403);
      }
      const alreadyRequested = Boolean(job.completion_requested_at && !job.completion_disputed_at);
      const updated = await requestJobCompletion(job, user.id);
      if (!updated) return jsonError("That status change is not allowed.");
      if (!alreadyRequested) {
        try {
          const customer = await loadCustomerContact(job.customer_id);
          if (customer) {
            await notifyCustomer({
              job: { ...job, ...updated },
              userId: job.customer_id,
              email: customer.email,
              phone: customer.phone,
              channel: updated.customer_delivery_channel ?? job.customer_delivery_channel ?? customer.lead_delivery_channel,
              event: "status_updated",
              extra: "The provider asked you to confirm this job is complete. Open the job to confirm or dispute within 7 days.",
              skipSend: Boolean(job.is_sample || customer.is_demo),
            });
          }
        } catch {
          // The completion request stays recorded even if email or SMS is unavailable.
        }
      }
      return jsonOk({
        job: updated ? (isOwner ? toMemberJob(updated) : toProviderJob(updated, true)) : updated,
        duplicate: alreadyRequested,
      });
    }
    if (action === "confirm_completion" || (typeof body?.status === "string" && body.status === "Completed")) {
      if (!isOwner) return jsonError("The customer must confirm that this job is complete.", 403);
      if (user.id !== job.customer_id) return jsonError("The customer must confirm that this job is complete.", 403);
      if (await jobPartiesAreLinked(job)) {
        return jsonError("Linked accounts cannot complete this job.", 403);
      }
      if (!job.completion_requested_at) {
        return jsonError("The provider needs to ask you to confirm completion first.");
      }
      if (job.completion_disputed_at) {
        return jsonError("This completion request was disputed. The provider can ask again after the work is finished.");
      }
      const updated = await confirmJobCompletion(job);
      if (!updated) return jsonError("That status change is not allowed.");
      return jsonOk({ job: updated ? (isOwner ? toMemberJob(updated) : toProviderJob(updated, true)) : updated });
    }
    if (action === "dispute_completion") {
      if (!isOwner) return jsonError("Only the customer can dispute completion.", 403);
      const updated = await disputeJobCompletion(job);
      if (!updated) return jsonError("That status change is not allowed.");
      return jsonOk({ job: updated ? (isOwner ? toMemberJob(updated) : toProviderJob(updated, true)) : updated });
    }

    const next = typeof body?.status === "string" ? body.status : "";
    const allowed = NEXT_STATUS[job.status] ?? [];
    if (!allowed.includes(next as JobStatus)) {
      return jsonError("That status change is not allowed.");
    }
    const updated = await sqlOne<typeof job>(
      `update jobs
       set status = $1,
           updated_at = now(),
           completed_at = case when $1 = 'Completed' then coalesce(completed_at, now()) else completed_at end
       where id = $2
       returning *`,
      [next, job.id],
    );
    try {
      const customer = await loadCustomerContact(job.customer_id);
      if (customer && updated) {
        await notifyCustomer({
          job: { ...job, ...updated, status: next as typeof job.status },
          userId: job.customer_id,
          email: customer.email,
          phone: customer.phone,
          channel: updated.customer_delivery_channel ?? job.customer_delivery_channel ?? customer.lead_delivery_channel,
          event: "status_updated",
          extra: `The job is now ${next}.`,
          skipSend: Boolean(job.is_sample || customer.is_demo),
        });
      }
    } catch {
      // Status stays updated even if email or SMS is unavailable.
    }
    return jsonOk({ job: updated ? (isOwner ? toMemberJob(updated) : toProviderJob(updated, true)) : updated });
  });
}
