import { clientIp, rateLimit, readJson, requireVerifiedEmail, TOO_MANY_REQUESTS, withRole } from "@/lib/api";
import { hasBusinessAdvertising, hasLeadCreditPack, InsufficientCreditsError, recordLeadUnlock, spendCredits } from "@/lib/credit-ledger";
import { canReceivePriorityLead } from "@/lib/credits";
import { DEFAULT_MAX_QUOTES } from "@/lib/contact";
import { maybeNotifyQuoteLimitReached } from "@/lib/quote-limit";
import { isNotApplicable, missingHbcfForJob, NOT_APPLICABLE } from "@/lib/credentials";
import { leadUnlockCreditsForJob } from "@/lib/credits";
import { loadCustomerContact, notifyCustomer } from "@/lib/customer-delivery";
import { sql, sqlOne, withTransaction } from "@/lib/db";
import {
  deliverAcceptedLead,
  persistLeadDeliveryPreference,
  summarizeLeadDelivery,
  validateLeadDeliveryChoice,
} from "@/lib/lead-delivery";
import { assertJobAcceptsQuote, JobConflictError, quoteLimitMessage } from "@/lib/job-guards";
import { getJob, getTradieByUserId, tradieMatchesJob } from "@/lib/queries";
import { cleanStagePayments, isQuoteFormMode, quoteNeedsStagePayments, stagePaymentTotal } from "@/lib/quote-documents";
import { maybeAwardTradieReferral } from "@/lib/invite-referrals";
import { cleanIsoDate, quoteIncludeFromJob } from "@/lib/quote-include";
import { cleanMultiline, cleanText, cleanWebsite, jsonError, jsonOk, optionalNumber } from "@/lib/validate";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return withRole(["tradie"], async (user) => {
    const ip = clientIp(request);
    if (!(await rateLimit(`quote-submit:${user.id}`, 8, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    if (!(await rateLimit(`quote-submit-ip:${ip}`, 12, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    const unverified = requireVerifiedEmail(user);
    if (unverified) return unverified;
    const { id } = await context.params;
    const job = await getJob(id);
    if (!job) return jsonError("Job not found", 404);
    if (job.status !== "Open" && job.status !== "Quoted") {
      return jsonError("This job is no longer accepting quotes.");
    }
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Create your tradie profile before quoting.", 400);
    if (profile.listing_status !== "active") return jsonError("Your listing is hidden.", 403);
    if (!job.is_sample && (user.is_demo || profile.is_sample)) {
      return jsonError("Sample listings cannot quote live customer jobs.", 403);
    }
    if (!(await tradieMatchesJob(profile.id, job))) {
      return jsonError("This job is outside your trade or service area.", 403);
    }
    const holdsLeadCreditPack = user.is_demo ? false : await hasLeadCreditPack(user.id);
    if (
      !canReceivePriorityLead({
        createdAt: job.created_at,
        isSample: job.is_sample,
        holdsLeadCreditPack,
      })
    ) {
      return jsonError(
        "This new lead is in the first 30 minutes and is released first to providers who hold an Annual Unlimited Lead Pack or a yearly lead credit pack.",
        403,
      );
    }
    if (!user.phone) return jsonError("Add your contact phone number before quoting.", 400);
    const quoteCount = job.quote_count ?? 0;
    const maxQuotes = job.max_quotes ?? DEFAULT_MAX_QUOTES;
    if (quoteCount >= maxQuotes) {
      return jsonError(quoteLimitMessage(maxQuotes), 409);
    }

    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");
    const deliveryPhone = cleanText(body.leadDeliveryPhone, 30) || user.phone;
    const delivery = validateLeadDeliveryChoice({
      channel: body.leadDeliveryChannel ?? profile.lead_delivery_channel ?? user.lead_delivery_channel ?? "email",
      email: user.email,
      phone: deliveryPhone,
    });
    if (!delivery.ok) return jsonError(delivery.error);
    const price = optionalNumber(body.price);
    const timeframe = cleanText(body.timeframe, 80);
    const scopeNotes = cleanMultiline(body.scopeNotes, 2000);
    const availableOn = cleanIsoDate(body.availableOn);
    const extraFees = optionalNumber(body.extraFees);
    const extraFeesNote = cleanText(body.extraFeesNote, 160);
    const licenceInsuranceNote = cleanText(body.licenceInsuranceNote, 200);
    const quoteInclude = quoteIncludeFromJob(job.quote_include);
    if (quoteInclude.includes("availability") && !availableOn) {
      return jsonError("Add the date you can start or attend.");
    }
    const formMode = isQuoteFormMode(body.formMode) ? body.formMode : profile.quote_form_mode === "own" ? "own" : "standard";
    const ownFormUrl = cleanWebsite(body.ownFormUrl) || profile.own_quote_form_url || null;
    if (formMode === "own" && !ownFormUrl) {
      return jsonError("Add the web address of your own quote form, or use the standard quote form.");
    }
    const stagePayments = cleanStagePayments(body.stagePayments);
    if (quoteNeedsStagePayments(job.payment_schedule, price) && stagePayments.length < 2) {
      return jsonError(
        "This job needs stage payments. Add at least two stages. The full amount does not have to be paid at the front.",
      );
    }
    if (stagePayments.length > 0 && price != null && Math.abs(stagePaymentTotal(stagePayments) - price) > 0.01) {
      return jsonError("Stage payments must add up to the quote price.");
    }
    const rawItems = Array.isArray(body.lineItems) ? body.lineItems.slice(0, 12) : [];
    const lineItems = rawItems
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const row = item as Record<string, unknown>;
        const label = cleanText(row.label, 80);
        const amount = optionalNumber(row.amount);
        if (!label || amount == null) return null;
        return { label, amount };
      })
      .filter((item): item is { label: string; amount: number } => item !== null);

    if (price == null || price <= 0 || !timeframe) {
      return jsonError("Price and estimated timeframe are required.");
    }

    const existing = await sqlOne("select id from quotes where job_id = $1 and tradie_id = $2", [job.id, profile.id]);
    if (existing) return jsonError("You have already quoted on this job.", 409);

    const quoteIsSample = Boolean(job.is_sample || user.is_demo || profile.is_sample);
    const advertising = quoteIsSample ? false : await hasBusinessAdvertising(user.id);
    const creditsRequired =
      quoteIsSample || advertising ? 0 : leadUnlockCreditsForJob(profile.trades, job, undefined, holdsLeadCreditPack);
    const hbcfPolicyRaw = cleanText(body.hbcfPolicy, 80) || profile.hbcf_policy || "";
    const hbcfPolicy = isNotApplicable(hbcfPolicyRaw) ? NOT_APPLICABLE : hbcfPolicyRaw || null;
    if (!quoteIsSample) {
      const missingHbcf = missingHbcfForJob(
        job.trade_slug,
        job.budget_min ? Number(job.budget_min) : null,
        job.budget_max ? Number(job.budget_max) : null,
        price,
        { hbcfProvider: profile.hbcf_provider, hbcfPolicy },
        { country: job.country, region: job.region, propertyKind: job.property_kind },
      );
      if (missingHbcf.length > 0) {
        return jsonError(
          `This Australian residential job is over $20,000 and needs Home Building Compensation Fund cover. Add the ${missingHbcf.join(" and ")} before quoting.`,
        );
      }
    }

    try {
      const quote = await withTransaction(async (query) => {
        await assertJobAcceptsQuote(query, { jobId: job.id, tradieId: profile.id });
        if (!quoteIsSample) {
          const unlocked = await recordLeadUnlock(query, {
            jobId: job.id,
            userId: user.id,
            credits: creditsRequired,
            deliveryChannel: delivery.channel,
          });
          if (unlocked && creditsRequired > 0) {
            await spendCredits(query, {
              userId: user.id,
              credits: creditsRequired,
              reason: "lead_unlock",
              referenceType: "lead_unlock",
              referenceId: `${job.id}:${user.id}`,
            });
          }
        }
        if (hbcfPolicy && hbcfPolicy !== profile.hbcf_policy) {
          await query(`update tradie_profiles set hbcf_policy = $2, updated_at = now() where id = $1`, [
            profile.id,
            hbcfPolicy,
          ]);
        }
        const rows = await query(
          `insert into quotes (job_id, tradie_id, price, timeframe, scope_notes, line_items, is_sample, form_mode, own_form_url, logo_url, stage_payments, available_on, extra_fees, extra_fees_note, licence_insurance_note)
           values ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10,$11::jsonb,$12,$13,$14,$15)
           returning *`,
          [
            job.id,
            profile.id,
            price,
            timeframe,
            scopeNotes,
            JSON.stringify(lineItems),
            quoteIsSample,
            formMode,
            formMode === "own" ? ownFormUrl : null,
            profile.logo_url || null,
            JSON.stringify(stagePayments),
            availableOn,
            extraFees,
            extraFeesNote,
            licenceInsuranceNote,
          ],
        );
        await query(`update jobs set status = 'Quoted', updated_at = now() where id = $1 and status = 'Open'`, [job.id]);
        return rows[0];
      });

      if (deliveryPhone && deliveryPhone !== user.phone) {
        await sql(
          `update users
           set phone = $2,
               phone_verified_at = case when phone is distinct from $2 then null else phone_verified_at end
           where id = $1`,
          [user.id, deliveryPhone],
        );
      }
      if (body.saveLeadDeliveryDefault === true) {
        await persistLeadDeliveryPreference({ userId: user.id, tradieId: profile.id, channel: delivery.channel });
      }

      const unlockedJob = (await getJob(job.id)) ?? job;
      let leadDelivery = null;
      try {
        leadDelivery = await deliverAcceptedLead({
          job: unlockedJob,
          userId: user.id,
          email: user.email,
          phone: deliveryPhone,
          channel: delivery.channel,
          includeContact: true,
          skipSend: quoteIsSample,
        });
      } catch {
        leadDelivery = {
          channel: delivery.channel,
          deliveries: [],
        };
      }

      try {
        const customer = await loadCustomerContact(job.customer_id);
        if (customer) {
          await notifyCustomer({
            job: unlockedJob,
            userId: job.customer_id,
            email: customer.email,
            phone: customer.phone,
            channel: unlockedJob.customer_delivery_channel ?? customer.lead_delivery_channel,
            event: "quote_received",
            extra: `${profile.business_name} accepted this lead and sent a quote.`,
            skipSend: Boolean(unlockedJob.is_sample || customer.is_demo),
          });
        }
      } catch {
        // Customer notification must not undo a successful lead acceptance.
      }

      try {
        await maybeNotifyQuoteLimitReached(unlockedJob);
      } catch {
        // Quote-limit outreach must not undo a successful quote.
      }

      await maybeAwardTradieReferral(user.id).catch(() => false);
      return jsonOk(
        {
          quote,
          creditsSpent: creditsRequired,
          leadDelivery,
          leadDeliverySummary: leadDelivery ? summarizeLeadDelivery(leadDelivery) : "Lead details are shown on this page.",
        },
        201,
      );
    } catch (error) {
      if (error instanceof JobConflictError) return jsonError(error.message, 409);
      if (error instanceof InsufficientCreditsError) {
        return Response.json(
          {
            error: error.message,
            buyCreditsUrl: "/payments",
            balance: error.balance,
            required: error.required,
          },
          { status: 402, headers: { "cache-control": "no-store" } },
        );
      }
      throw error;
    }
  });
}
