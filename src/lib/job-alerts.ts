import { CURRENT_STATUS } from "./credential-checks";
import { randomBytes } from "node:crypto";
import { sql, sqlOne } from "./db";
import {
  JOB_ALERT_EMAIL_PER_DAY,
  JOB_ALERT_EMAIL_PER_JOB,
  JOB_ALERT_EMAIL_PER_TRADIE_DAY,
  channelAfterEmailUnsubscribe,
  isJobAlertUnsubscribeToken,
  jobAlertEmailCopy,
  jobAlertEmailEnabled,
} from "./job-alert-email";
import type { RegionCountries } from "./constants";
import { mayBeSameCountry } from "./geo";
import { customerIsVerified } from "./email-verify";
import { sendEmail as sendSharedEmail, sendSms as sendSharedSms } from "./notify";
import { isValidMobilePhone } from "./phone";
import { redactPublicContactDetails } from "./public-jobs";
import { coordsForPlace, distanceKm } from "./region-coords";
import { clampAlertRadius, coveredRegions, coveredTrades, limitsForPlan } from "./subscription-plans";
import type { Job } from "./types";

export const JOB_ALERT_SMS_PER_JOB = 20;
export const JOB_ALERT_SMS_PER_TRADIE_DAY = 10;
export const JOB_ALERT_SMS_PER_CUSTOMER_DAY = 20;
export const JOB_ALERT_SMS_PER_IP_DAY = 20;
export const JOB_ALERT_SMS_PER_DAY = 200;

export const JOB_ALERT_CHANNELS = ["off", "email", "sms", "both"] as const;
export type JobAlertChannel = (typeof JOB_ALERT_CHANNELS)[number];

export const JOB_ALERT_RADII_KM = [10, 25, 50, 100, 250] as const;

const SPECIAL_AREAS = new Set(["Remote", "Cross-Border", "International", "Worldwide"]);

export function normalizeJobAlertChannel(value: unknown): JobAlertChannel {
  return JOB_ALERT_CHANNELS.includes(value as JobAlertChannel) ? (value as JobAlertChannel) : "email";
}

export function normalizeJobAlertRadius(value: unknown): number {
  const radius = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(radius)) return 25;
  return Math.min(250, Math.max(5, Math.round(radius)));
}

export function normalizeJobAlertEmail(value: unknown, fallback = true): boolean {
  if (value === false || value === "false" || value === "off" || value === 0 || value === "0") return false;
  if (value === true || value === "true" || value === "on" || value === 1 || value === "1") return true;
  return fallback;
}

export function resolveJobAlertPreference(
  channelValue: unknown,
  emailValue: unknown,
): { channel: JobAlertChannel; email: boolean } {
  const channel = normalizeJobAlertChannel(channelValue);
  const email = normalizeJobAlertEmail(emailValue, channel === "email" || channel === "both");
  if (channel === "off") return { channel: "off", email: false };
  if (!email && channel === "email") return { channel: "off", email: false };
  if (!email && channel === "both") return { channel: "sms", email: false };
  if (email && channel === "sms") return { channel: "both", email: true };
  return { channel, email };
}

export function jobMatchesWorkArea(input: {
  jobRegion: string;
  jobSuburb?: string | null;
  jobCountry?: string | null;
  jobWorkMode?: string | null;
  serviceRegions: readonly string[];
  serviceCountries?: RegionCountries;
  radiusKm: number;
}): boolean {
  const jobRegion = input.jobRegion.trim();
  const areas = input.serviceRegions.map((region) => region.trim()).filter(Boolean);
  if (areas.length === 0) return false;

  const jobSpecial =
    SPECIAL_AREAS.has(jobRegion) ||
    SPECIAL_AREAS.has(input.jobCountry ?? "") ||
    input.jobWorkMode === "remote" ||
    input.jobWorkMode === "cross_border" ||
    input.jobWorkMode === "international";
  const countryOf = (area: string) => input.serviceCountries?.[area];
  if (jobSpecial) {
    return areas.some(
      (area) =>
        SPECIAL_AREAS.has(area) || (area === jobRegion && mayBeSameCountry(countryOf(area), input.jobCountry)),
    );
  }

  if (
    areas.some(
      (area) => (area === jobRegion || area === input.jobSuburb) && mayBeSameCountry(countryOf(area), input.jobCountry),
    )
  ) {
    return true;
  }

  const jobCoord = coordsForPlace(jobRegion, input.jobCountry) ?? coordsForPlace(input.jobSuburb, input.jobCountry);
  if (!jobCoord) return false;
  return areas.some((area) => {
    const areaCoord = coordsForPlace(area, countryOf(area));
    return Boolean(areaCoord && distanceKm(jobCoord, areaCoord) <= input.radiusKm);
  });
}

export function providerMatchesJobAlert(input: {
  jobTrade: string;
  trades: readonly string[];
  jobRegion: string;
  jobSuburb?: string | null;
  jobCountry?: string | null;
  jobWorkMode?: string | null;
  serviceRegions: readonly string[];
  serviceCountries?: RegionCountries;
  radiusKm: number;
}): boolean {
  if (!input.trades.includes(input.jobTrade)) return false;
  return jobMatchesWorkArea({
    jobRegion: input.jobRegion,
    jobSuburb: input.jobSuburb,
    jobCountry: input.jobCountry,
    jobWorkMode: input.jobWorkMode,
    serviceRegions: input.serviceRegions,
    serviceCountries: input.serviceCountries,
    radiusKm: input.radiusKm,
  });
}

type AlertRecipient = {
  tradie_id: string;
  user_id: string;
  email: string;
  phone: string | null;
  verification_status: string;
  channel: JobAlertChannel;
  job_alert_email: boolean;
  unsubscribe_token: string | null;
  radius_km: number;
  regions: string[];
  region_countries: RegionCountries;
  trades: string[];
  subscription_plan: string | null;
};

async function sendEmail(
  to: string,
  subject: string,
  text: string,
  html: string,
  headers: Record<string, string>,
): Promise<{ status: "sent" | "queued" | "failed"; detail: string }> {
  const result = await sendSharedEmail(to, subject, text, { html, headers });
  return {
    status: result.status === "queued_provider_not_configured" ? "queued" : result.status,
    detail: result.detail,
  };
}

async function sendSms(to: string, text: string): Promise<{ status: "sent" | "queued" | "failed"; detail: string }> {
  const twilioReady = Boolean(
    process.env.TWILIO_ACCOUNT_SID?.trim() && process.env.TWILIO_AUTH_TOKEN?.trim() && process.env.TWILIO_FROM_NUMBER?.trim(),
  );
  if (twilioReady) {
    const result = await sendSharedSms(to, text);
    return {
      status: result.status === "queued_provider_not_configured" ? "queued" : result.status,
      detail: result.detail,
    };
  }
  const apiKey = process.env.INFOBIP_API_KEY?.trim();
  const baseUrl = process.env.INFOBIP_BASE_URL?.trim();
  const from = process.env.INFOBIP_SMS_FROM?.trim() || "UberTradies";
  if (!apiKey || !baseUrl) return { status: "queued", detail: "SMS provider is not connected. The alert was recorded." };
  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/sms/2/text/advanced`, {
      method: "POST",
      headers: {
        authorization: `App ${apiKey}`,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        messages: [{ from, destinations: [{ to }], text }],
      }),
    });
    if (!response.ok) return { status: "failed", detail: `SMS provider returned ${response.status}` };
    return { status: "sent", detail: "SMS sent." };
  } catch (error) {
    return { status: "failed", detail: error instanceof Error ? error.message : "SMS send failed." };
  }
}

function smsAlertCopy(job: Job): string {
  const place = redactPublicContactDetails([job.suburb, job.region].filter(Boolean).join(", "));
  return [`A new job is listed in your work area.`, redactPublicContactDetails(job.title), place, `Open the job: https://ubertradies.site/jobs/${job.id}`].join(
    "\n",
  );
}

async function customerMayTriggerAlerts(job: Job): Promise<{ email: boolean; sms: boolean; name: string | null }> {
  const customer = await sqlOne<{
    email: string;
    phone: string | null;
    is_demo: boolean;
    name: string;
    email_verified_at: string | null;
    phone_verified_at: string | null;
  }>(
    `select email, phone, is_demo, name, email_verified_at::text as email_verified_at, phone_verified_at::text as phone_verified_at
     from users where id = $1`,
    [job.customer_id],
  );
  if (!customer || customer.is_demo) return { email: false, sms: false, name: null };
  if (!customer.email || !customer.email.includes("@")) return { email: false, sms: false, name: customer.name };
  return {
    email: true,
    sms: customerIsVerified(customer) && isValidMobilePhone(customer.phone),
    name: customer.name,
  };
}

async function customerMayTriggerSms(job: Job): Promise<boolean> {
  return (await customerMayTriggerAlerts(job)).sms;
}

async function smsCapReached(job: Job, tradieId: string): Promise<boolean> {
  const counts = await sqlOne<{ job_n: string; tradie_n: string; customer_n: string; ip_n: string; day_n: string }>(
    `select
       (select count(*)::text from job_alert_deliveries where job_id = $1 and channel = 'sms' and status in ('sent', 'queued')) as job_n,
       (select count(*)::text from job_alert_deliveries where tradie_id = $2 and channel = 'sms' and status in ('sent', 'queued') and created_at >= now() - interval '1 day') as tradie_n,
       (
         (select count(*) from job_alert_deliveries d join jobs j on j.id = d.job_id where j.customer_id = $3 and d.channel = 'sms' and d.status in ('sent', 'queued') and d.created_at >= now() - interval '1 day')
         + (select count(*) from customer_deliveries where user_id = $3 and channel = 'sms' and status in ('sent', 'queued_provider_not_configured') and created_at >= now() - interval '1 day')
       )::text as customer_n,
       (
         (select count(*) from job_alert_deliveries d join jobs j on j.id = d.job_id where $4 <> '' and j.posted_ip = $4 and d.channel = 'sms' and d.status in ('sent', 'queued') and d.created_at >= now() - interval '1 day')
         + (select count(*) from customer_deliveries d join jobs j on j.id = d.job_id where $4 <> '' and j.posted_ip = $4 and d.channel = 'sms' and d.status in ('sent', 'queued_provider_not_configured') and d.created_at >= now() - interval '1 day')
       )::text as ip_n,
       (
         (select count(*) from job_alert_deliveries where channel = 'sms' and status in ('sent', 'queued') and created_at >= now() - interval '1 day')
         + (select count(*) from customer_deliveries where channel = 'sms' and status in ('sent', 'queued_provider_not_configured') and created_at >= now() - interval '1 day')
       )::text as day_n`,
    [job.id, tradieId, job.customer_id, job.posted_ip ?? ""],
  );
  return (
    Number(counts?.job_n ?? 0) >= JOB_ALERT_SMS_PER_JOB ||
    Number(counts?.tradie_n ?? 0) >= JOB_ALERT_SMS_PER_TRADIE_DAY ||
    Number(counts?.customer_n ?? 0) >= JOB_ALERT_SMS_PER_CUSTOMER_DAY ||
    Number(counts?.ip_n ?? 0) >= JOB_ALERT_SMS_PER_IP_DAY ||
    Number(counts?.day_n ?? 0) >= JOB_ALERT_SMS_PER_DAY
  );
}

async function emailCapReached(jobId: string, tradieId: string): Promise<boolean> {
  const counts = await sqlOne<{ job_n: string; tradie_n: string; day_n: string }>(
    `select
       (select count(*)::text from job_alert_deliveries where job_id = $1 and channel = 'email' and status in ('sent', 'queued')) as job_n,
       (select count(*)::text from job_alert_deliveries where tradie_id = $2 and channel = 'email' and status in ('sent', 'queued') and created_at >= now() - interval '1 day') as tradie_n,
       (select count(*)::text from job_alert_deliveries where channel = 'email' and status in ('sent', 'queued') and created_at >= now() - interval '1 day') as day_n`,
    [jobId, tradieId],
  );
  return (
    Number(counts?.job_n ?? 0) >= JOB_ALERT_EMAIL_PER_JOB ||
    Number(counts?.tradie_n ?? 0) >= JOB_ALERT_EMAIL_PER_TRADIE_DAY ||
    Number(counts?.day_n ?? 0) >= JOB_ALERT_EMAIL_PER_DAY
  );
}

async function ensureUnsubscribeToken(tradieId: string, existing: string | null): Promise<string> {
  if (isJobAlertUnsubscribeToken(existing)) return existing;
  const token = randomBytes(24).toString("hex");
  await sql(
    `update tradie_profiles
     set job_alert_unsubscribe_token = $2, updated_at = now()
     where id = $1 and (job_alert_unsubscribe_token is null or job_alert_unsubscribe_token = '')`,
    [tradieId, token],
  );
  const row = await sqlOne<{ job_alert_unsubscribe_token: string | null }>(
    `select job_alert_unsubscribe_token from tradie_profiles where id = $1`,
    [tradieId],
  );
  return isJobAlertUnsubscribeToken(row?.job_alert_unsubscribe_token) ? row.job_alert_unsubscribe_token : token;
}

export async function unsubscribeJobAlertEmails(token: string): Promise<boolean> {
  if (!isJobAlertUnsubscribeToken(token)) return false;
  const row = await sqlOne<{ id: string; job_alert_channel: JobAlertChannel }>(
    `select id, job_alert_channel from tradie_profiles where job_alert_unsubscribe_token = $1`,
    [token],
  );
  if (!row) return false;
  await sql(
    `update tradie_profiles
     set job_alert_email = false,
         job_alert_channel = $2,
         updated_at = now()
     where id = $1`,
    [row.id, channelAfterEmailUnsubscribe(row.job_alert_channel)],
  );
  return true;
}

export async function notifyMatchingProviders(job: Job): Promise<number> {
  if (job.is_sample) return 0;
  const customer = await customerMayTriggerAlerts(job);
  if (!customer.email) return 0;
  const smsAllowed = await customerMayTriggerSms(job);
  const recipients = await sql<AlertRecipient>(
    `select p.id as tradie_id, u.id as user_id, u.email, u.phone, ${CURRENT_STATUS} as verification_status, p.job_alert_channel as channel,
            coalesce(p.job_alert_email, true) as job_alert_email,
            p.job_alert_unsubscribe_token as unsubscribe_token,
            p.job_alert_radius_km as radius_km,
            coalesce(array_agg(distinct a.region) filter (where a.region is not null), '{}') as regions,
            coalesce(jsonb_object_agg(a.region, coalesce(a.country, p.country)) filter (where a.region is not null), '{}') as region_countries,
            coalesce(array_agg(distinct t.trade_slug) filter (where t.trade_slug is not null), '{}') as trades,
            (
              select s.plan_id from tradie_subscriptions s
              where s.user_id = u.id
                and s.status in ('active', 'trialing', 'past_due')
                and s.current_period_end > now()
              order by s.updated_at desc
              limit 1
            ) as subscription_plan
     from tradie_profiles p
     join users u on u.id = p.user_id
     left join tradie_service_areas a on a.tradie_id = p.id
     left join tradie_trades t on t.tradie_id = p.id
     where p.listing_status = 'active'
       and p.is_sample = false
       and u.is_demo = false
       and p.job_alert_channel <> 'off'
       and (
         exists (
           select 1 from credit_purchases cp
           where cp.user_id = u.id and cp.status = 'paid'
             and (
               (cp.pack_id = 'advertise' and cp.paid_at >= now() - interval '12 months')
               or (cp.pack_id in ('yearly-lite', 'yearly-starter', 'yearly-advanced', 'yearly-premium', 'yearly-platinum')
                   and cp.paid_at >= now() - interval '12 months')
               or (cp.pack_id in ('monthly-lite', 'monthly-starter', 'monthly-advanced', 'monthly-premium', 'monthly-platinum')
                   and cp.paid_at >= now() - interval '31 days')
             )
         )
         or exists (
           select 1 from tradie_subscriptions s
           where s.user_id = u.id
             and s.status in ('active', 'trialing', 'past_due')
             and s.current_period_end > now()
         )
       )
     group by p.id, u.id, u.email, u.phone`,
  );

  const smsText = smsAlertCopy(job);
  let delivered = 0;
  for (const recipient of recipients) {
    const limits = limitsForPlan(recipient.subscription_plan);
    const trades = coveredTrades(recipient.trades.slice().sort(), limits);
    const regions = coveredRegions(recipient.regions.slice().sort(), limits);
    if (!trades.includes(job.trade_slug)) continue;
    if (
      !providerMatchesJobAlert({
        jobTrade: job.trade_slug,
        trades,
        jobRegion: job.region,
        jobSuburb: job.suburb,
        jobCountry: job.country,
        jobWorkMode: job.work_mode,
        serviceRegions: regions,
        serviceCountries: recipient.region_countries,
        radiusKm: clampAlertRadius(recipient.radius_km, limits),
      })
    ) {
      continue;
    }

    const channels: Array<"email" | "sms"> = [];
    const wantsSms = recipient.channel === "sms" || recipient.channel === "both";
    const smsReady =
      smsAllowed &&
      wantsSms &&
      recipient.verification_status === "Compliance Checked" &&
      isValidMobilePhone(recipient.phone);
    if (jobAlertEmailEnabled(recipient.channel, recipient.job_alert_email) || (wantsSms && !smsReady && recipient.job_alert_email)) {
      channels.push("email");
    }
    if (smsReady) {
      channels.push("sms");
    }

    for (const channel of channels) {
      const destination = channel === "email" ? recipient.email : recipient.phone || "";
      if (!destination) {
        await sql(
          `insert into job_alert_deliveries (job_id, tradie_id, channel, destination, status, detail)
           values ($1,$2,$3,$4,'skipped','No phone number is saved for SMS alerts.')
           on conflict (job_id, tradie_id, channel) do nothing`,
          [job.id, recipient.tradie_id, channel, ""],
        );
        continue;
      }
      if (channel === "sms" && (await smsCapReached(job, recipient.tradie_id))) {
        await sql(
          `insert into job_alert_deliveries (job_id, tradie_id, channel, destination, status, detail)
           values ($1,$2,$3,$4,'skipped','SMS alert cap reached.')
           on conflict (job_id, tradie_id, channel) do nothing`,
          [job.id, recipient.tradie_id, channel, destination],
        );
        continue;
      }
      if (channel === "email" && (await emailCapReached(job.id, recipient.tradie_id))) {
        await sql(
          `insert into job_alert_deliveries (job_id, tradie_id, channel, destination, status, detail)
           values ($1,$2,$3,$4,'skipped','Email alert cap reached.')
           on conflict (job_id, tradie_id, channel) do nothing`,
          [job.id, recipient.tradie_id, channel, destination],
        );
        continue;
      }
      let result: { status: "sent" | "queued" | "failed"; detail: string };
      if (channel === "email") {
        const token = await ensureUnsubscribeToken(recipient.tradie_id, recipient.unsubscribe_token);
        const copy = jobAlertEmailCopy({ job, customerName: customer.name, unsubscribeToken: token });
        result = await sendEmail(destination, copy.subject, copy.text, copy.html, copy.headers);
      } else {
        result = await sendSms(destination, smsText);
      }
      await sql(
        `insert into job_alert_deliveries (job_id, tradie_id, channel, destination, status, detail)
         values ($1,$2,$3,$4,$5,$6)
         on conflict (job_id, tradie_id, channel) do nothing`,
        [job.id, recipient.tradie_id, channel, destination, result.status, result.detail],
      );
      if (result.status === "sent" || result.status === "queued") delivered += 1;
    }
  }
  return delivered;
}
