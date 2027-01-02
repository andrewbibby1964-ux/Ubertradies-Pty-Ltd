import { clientIp, requireVerifiedEmail, withRole, withUser, readJson, rateLimit, TOO_MANY_REQUESTS } from "@/lib/api";
import {
  countryForRegion,
  currencyForRegion,
  isTradeSlug,
  isValidJobLocation,
  timezoneForRegion,
} from "@/lib/constants";
import { isWorkMode, normalizeCountry } from "@/lib/geo";
import { InsufficientCreditsError, spendCredits } from "@/lib/credit-ledger";
import { normalizeMaxQuotes } from "@/lib/contact";
import {
  customerIntentFromSearch,
  jobPostCredits,
  discountedLeadUnlockCredits,
  leadUnlockCredits,
  leadUnlockCreditsForJob,
  listingKindForTrade,
  listingModelForTrades,
} from "@/lib/credits";
import { hasBusinessAdvertising, hasLeadCreditPack, hasPaidCreditPack } from "@/lib/credit-ledger";
import { sql, withTransaction } from "@/lib/db";
import { listDemoJobsForAreas, listDemoJobsForCustomer } from "@/lib/demo-jobs";
import { listDemoSampleJobs, listJobsForCustomer, listJobsForTradie, listOpenJobs } from "@/lib/queries";
import { findRecentDuplicateJob, findSubmittedJob } from "@/lib/job-guards";
import { redactJobContactText } from "@/lib/public-jobs";
import { mergeDemoJobs } from "@/lib/demo-jobs";
import { getTradieByUserId } from "@/lib/queries";
import { notifyCustomer, saveCustomerDeliveryChoice, validateLeadDeliveryChoice } from "@/lib/customer-delivery";
import { notifyMatchingProviders } from "@/lib/job-alerts";
import { customerFirstName } from "@/lib/customer-name";
import { normalizeQuoteInclude } from "@/lib/quote-include";
import { jobPrefersStagePayments } from "@/lib/quote-documents";
import { requirePrivacyConsent } from "@/lib/privacy-consent";
import { cleanMultiline, cleanText, jsonError, jsonOk, optionalNumber } from "@/lib/validate";
import type { Job } from "@/lib/types";

export async function GET(request: Request) {
  return withUser(async (user) => {
    const url = new URL(request.url);
    if (user.role === "customer") {
      if (user.is_demo) {
        let seeded: Awaited<ReturnType<typeof listDemoSampleJobs>> = [];
        try {
          seeded = await listDemoSampleJobs();
        } catch {
          seeded = [];
        }
        return jsonOk({ jobs: mergeDemoJobs(seeded, listDemoJobsForCustomer()), demo: true });
      }
      return jsonOk({ jobs: await listJobsForCustomer(user.id) });
    }
    if (user.role === "tradie") {
      const profile = await getTradieByUserId(user.id);
      if (!profile) return jsonOk({ jobs: [], profile: null });
      if (user.is_demo) {
        let seeded: Awaited<ReturnType<typeof listDemoSampleJobs>> = [];
        try {
          seeded = await listDemoSampleJobs();
        } catch {
          seeded = [];
        }
        return jsonOk({
          jobs: mergeDemoJobs(seeded, listDemoJobsForAreas(profile.regions), profile.regions, { leadsOnly: true }),
          quotedJobs: [],
          profile,
          advertising: false,
          leadCredits: 0,
          listingModel: listingModelForTrades(profile.trades),
          demo: true,
        });
      }
      const holdsLeadCreditPack = await hasLeadCreditPack(user.id);
      const jobs = await listOpenJobs({
        trade: url.searchParams.get("trade") || undefined,
        region: url.searchParams.get("region") || undefined,
        matchingTradieId: profile.id,
        holdsLeadCreditPack,
      });
      const advertising = user.is_demo ? false : await hasBusinessAdvertising(user.id);
      const leadCredits =
        advertising || user.is_demo ? 0 : discountedLeadUnlockCredits(leadUnlockCredits(profile.trades), holdsLeadCreditPack);
      return jsonOk({
        jobs: jobs.map((job) => ({
          ...redactJobContactText(job),
          customer_name: customerFirstName(job.customer_name),
          customer_email: null,
          customer_phone: null,
          lead_credits:
            advertising || user.is_demo
              ? 0
              : leadUnlockCreditsForJob(profile.trades, job, undefined, holdsLeadCreditPack),
        })),
        quotedJobs: (await listJobsForTradie(profile.id)).map((job) => ({
          ...redactJobContactText(job),
          customer_name: customerFirstName(job.customer_name),
          customer_email: null,
          customer_phone: null,
        })),
        profile,
        advertising,
        leadCredits,
        listingModel: listingModelForTrades(profile.trades),
      });
    }
    const jobs = await sql<Job>(
      `select j.*, u.name as customer_name,
              (select count(*)::int from quotes q where q.job_id = j.id) as quote_count
       from jobs j join users u on u.id = j.customer_id
       order by j.updated_at desc limit 100`,
    );
    return jsonOk({ jobs });
  });
}

export async function POST(request: Request) {
  return withRole(["customer"], async (user) => {
    const ip = clientIp(request);
    if (!(await rateLimit(`job-post-try:${user.id}`, 30, 10 * 60 * 1000))) {
      return jsonError(TOO_MANY_REQUESTS, 429);
    }
    const unverified = requireVerifiedEmail(user);
    if (unverified && !user.is_demo) return unverified;
    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");
    const submissionId =
      typeof body.submissionId === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(body.submissionId)
        ? body.submissionId
        : null;
    // Trying again for a job that was already saved does not count as another post.
    const existing =
      (await findSubmittedJob(sql, { customerId: user.id, submissionId })) ??
      (!submissionId
        ? await findRecentDuplicateJob(sql, {
            customerId: user.id,
            title: cleanText(body.title, 120),
            description: cleanMultiline(body.description, 4000),
            trade: typeof body.trade === "string" ? body.trade : "",
          })
        : null);
    if (!existing) {
      if (!(await rateLimit(`job-post:${user.id}`, 8, 10 * 60 * 1000))) {
        return jsonError(TOO_MANY_REQUESTS, 429);
      }
      if (!(await rateLimit(`job-post-ip:${ip}`, 12, 10 * 60 * 1000))) {
        return jsonError(TOO_MANY_REQUESTS, 429);
      }
      if (!(await rateLimit(`job-post-day:${user.id}`, 8, 24 * 60 * 60 * 1000))) {
        return jsonError(TOO_MANY_REQUESTS, 429);
      }
      if (!(await rateLimit(`job-post-ip-day:${ip}`, 16, 24 * 60 * 60 * 1000))) {
        return jsonError(TOO_MANY_REQUESTS, 429);
      }
    }
    const consent = requirePrivacyConsent(body);
    if (!consent.ok) return jsonError(consent.error, 400, { code: consent.code });
    const title = cleanText(body.title, 120);
    const trade = typeof body.trade === "string" ? body.trade : "";
    const suburb = cleanText(body.suburb, 80);
    const region = cleanText(body.region, 80);
    const country = normalizeCountry(typeof body.country === "string" ? body.country : "") || countryForRegion(region);
    const workMode = isWorkMode(typeof body.workMode === "string" ? body.workMode : "")
      ? body.workMode
      : country === "Remote"
        ? "remote"
        : country === "Cross-Border"
          ? "cross_border"
          : country === "International" || country === "Worldwide"
            ? "international"
            : "onsite";
    const timezone = cleanText(body.timezone, 80) || timezoneForRegion(region, country);
    const currency = currencyForRegion(region, country);
    const description = cleanMultiline(body.description, 4000);
    const urgency = body.urgency === "urgent" || body.urgency === "this_week" ? body.urgency : "flexible";
    const budgetMin = optionalNumber(body.budgetMin);
    const budgetMax = optionalNumber(body.budgetMax);
    const propertyKind = body.propertyKind === "commercial" ? "commercial" : "residential";
    const paymentSchedule =
      body.paymentSchedule === "stages" || body.paymentSchedule === "full"
        ? body.paymentSchedule
        : jobPrefersStagePayments(budgetMax, budgetMin)
          ? "stages"
          : "full";
    const listingKind = listingKindForTrade(trade, typeof body.listingKind === "string" ? body.listingKind : null);
    const intent = customerIntentFromSearch(typeof body.intent === "string" ? body.intent : null);
    const allowMoreQuotes = body.allowMoreQuotes === true;
    const maxQuotes = normalizeMaxQuotes(allowMoreQuotes, optionalNumber(body.maxQuotes));
    const quoteInclude = normalizeQuoteInclude(body.quoteInclude);

    if (!title || !isTradeSlug(trade) || !suburb || !isValidJobLocation(region, country) || description.length < 20) {
      return jsonError(
        "Title, category, city or suburb, country or remote/cross-border location, and a description of at least 20 characters are required.",
      );
    }

    const sampleJob = Boolean(user.is_demo);
    const deliveryPhone = cleanText(body.leadDeliveryPhone, 30) || user.phone;
    if (!deliveryPhone) {
      return jsonError("Add your contact phone number before posting a job.");
    }
    const delivery = validateLeadDeliveryChoice({
      channel: body.leadDeliveryChannel ?? user.lead_delivery_channel ?? "email",
      email: user.email,
      phone: deliveryPhone,
    });
    if (!delivery.ok) return jsonError(delivery.error);
    if (intent === "contact" && !sampleJob && !(await hasPaidCreditPack(user.id))) {
      return Response.json(
        {
          error: "Request contact after a platform fee, commission, or credit pack is purchased.",
          buyCreditsUrl: "/payments?intent=contact",
        },
        { status: 402, headers: { "cache-control": "no-store" } },
      );
    }
    const creditsRequired = sampleJob ? 0 : jobPostCredits();

    try {
      const { job, duplicate } = await withTransaction(async (query) => {
        const submitted =
          (await findSubmittedJob(query, { customerId: user.id, submissionId })) ??
          (!submissionId
            ? await findRecentDuplicateJob(query, {
                customerId: user.id,
                title,
                description,
                trade,
              })
            : null);
        if (submitted) return { job: submitted, duplicate: true };
        const inserted = await query<Job>(
          `insert into jobs (customer_id, title, trade_slug, suburb, region, country, timezone, work_mode, currency, property_kind, payment_schedule, description, budget_min, budget_max, urgency, is_sample, max_quotes, allow_more_quotes, privacy_accepted_at, customer_delivery_channel, quote_include, posted_ip, id)
           values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21::jsonb,$22,coalesce($23::uuid, gen_random_uuid()))
           returning *`,
          [
            user.id,
            title,
            trade,
            suburb,
            region,
            country || null,
            timezone,
            workMode,
            currency,
            propertyKind,
            paymentSchedule,
            description,
            budgetMin,
            budgetMax,
            urgency,
            sampleJob,
            maxQuotes,
            allowMoreQuotes,
            consent.privacyAcceptedAt,
            delivery.channel,
            JSON.stringify(quoteInclude),
            ip,
            submissionId,
          ],
        );
        const created = inserted[0];
        if (!created) throw new Error("Could not post job");
        if (creditsRequired > 0) {
          await spendCredits(query, {
            userId: user.id,
            credits: creditsRequired,
            reason:
              listingKind === "tender"
                ? "tender_post"
                : listingKind === "training"
                  ? "training_inquiry"
                  : listingKind === "service"
                    ? "service_signup"
                    : intent === "contact"
                      ? "contact_request"
                      : intent === "quote"
                        ? "quote_request"
                        : "job_post",
            referenceType: "job",
            referenceId: created.id,
          });
        }
        return { job: created, duplicate: false };
      });
      // Saved for a retry too, because the customer may have corrected their phone number before trying again.
      await saveCustomerDeliveryChoice({
        userId: user.id,
        jobId: job.id,
        channel: delivery.channel,
        phone: deliveryPhone !== user.phone ? deliveryPhone : null,
      }).catch(() => undefined);
      if (duplicate) {
        return jsonOk({
          job,
          creditsSpent: 0,
          privacyAcceptedAt: consent.privacyAcceptedAt,
          customerDelivery: null,
          duplicate: true,
        });
      }
      await notifyMatchingProviders(job).catch(() => 0);
      let customerDelivery = null;
      try {
        customerDelivery = await notifyCustomer({
          job: { ...job, customer_delivery_channel: delivery.channel },
          userId: user.id,
          email: user.email,
          phone: deliveryPhone,
          channel: delivery.channel,
          event: "job_posted",
          skipSend: sampleJob,
        });
      } catch {
        customerDelivery = null;
      }
      return jsonOk(
        { job, creditsSpent: creditsRequired, privacyAcceptedAt: consent.privacyAcceptedAt, customerDelivery },
        201,
      );
    } catch (error) {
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
