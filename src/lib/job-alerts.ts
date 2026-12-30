import { sql, sqlOne } from "./db";
import { sendEmail as sendSharedEmail, sendSms as sendSharedSms } from "./notify";
import { isValidMobilePhone } from "./phone";
import { coordsForPlace, distanceKm } from "./region-coords";
import type { Job } from "./types";

export const JOB_ALERT_SMS_PER_JOB = 20;
export const JOB_ALERT_SMS_PER_TRADIE_DAY = 10;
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

export function jobMatchesWorkArea(input: {
  jobRegion: string;
  jobSuburb?: string | null;
  jobCountry?: string | null;
  jobWorkMode?: string | null;
  serviceRegions: readonly string[];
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
  if (jobSpecial) {
    return areas.some((area) => SPECIAL_AREAS.has(area) || area === jobRegion);
  }

  if (areas.some((area) => area === jobRegion || area === input.jobSuburb)) return true;

  const jobCoord = coordsForPlace(jobRegion) ?? coordsForPlace(input.jobSuburb);
  if (!jobCoord) return false;
  return areas.some((area) => {
    const areaCoord = coordsForPlace(area);
    return Boolean(areaCoord && distanceKm(jobCoord, areaCoord) <= input.radiusKm);
  });
}

type AlertRecipient = {
  tradie_id: string;
  email: string;
  phone: string | null;
  verification_status: string;
  channel: JobAlertChannel;
  radius_km: number;
  regions: string[];
  trades: string[];
};

async function sendEmail(to: string, subject: string, text: string): Promise<{ status: "sent" | "queued" | "failed"; detail: string }> {
  const result = await sendSharedEmail(to, subject, text);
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

function alertCopy(job: Job): { subject: string; text: string } {
  const place = [job.suburb, job.region].filter(Boolean).join(", ");
  const subject = `New ${job.trade_slug} job in ${place}`;
  const text = [
    `A new job is listed in your work area.`,
    `${job.title}`,
    `${place}`,
    job.description.slice(0, 280),
    `Open the job: https://ubertradies.site/tradie/jobs`,
  ].join("\n");
  return { subject, text };
}

async function customerMayTriggerSms(job: Job): Promise<boolean> {
  const customer = await sqlOne<{ email: string; phone: string | null; is_demo: boolean }>(
    `select email, phone, is_demo from users where id = $1`,
    [job.customer_id],
  );
  if (!customer || customer.is_demo) return false;
  if (!customer.email || !customer.email.includes("@")) return false;
  return isValidMobilePhone(customer.phone);
}

async function smsCapReached(jobId: string, tradieId: string): Promise<boolean> {
  const counts = await sqlOne<{ job_n: string; tradie_n: string; day_n: string }>(
    `select
       (select count(*)::text from job_alert_deliveries where job_id = $1 and channel = 'sms' and status in ('sent', 'queued')) as job_n,
       (select count(*)::text from job_alert_deliveries where tradie_id = $2 and channel = 'sms' and status in ('sent', 'queued') and created_at >= now() - interval '1 day') as tradie_n,
       (select count(*)::text from job_alert_deliveries where channel = 'sms' and status in ('sent', 'queued') and created_at >= now() - interval '1 day') as day_n`,
    [jobId, tradieId],
  );
  return (
    Number(counts?.job_n ?? 0) >= JOB_ALERT_SMS_PER_JOB ||
    Number(counts?.tradie_n ?? 0) >= JOB_ALERT_SMS_PER_TRADIE_DAY ||
    Number(counts?.day_n ?? 0) >= JOB_ALERT_SMS_PER_DAY
  );
}

export async function notifyMatchingProviders(job: Job): Promise<number> {
  if (job.is_sample) return 0;
  const smsAllowed = await customerMayTriggerSms(job);
  const recipients = await sql<AlertRecipient>(
    `select p.id as tradie_id, u.email, u.phone, p.verification_status, p.job_alert_channel as channel,
            p.job_alert_radius_km as radius_km,
            coalesce(array_agg(distinct a.region) filter (where a.region is not null), '{}') as regions,
            coalesce(array_agg(distinct t.trade_slug) filter (where t.trade_slug is not null), '{}') as trades
     from tradie_profiles p
     join users u on u.id = p.user_id
     left join tradie_service_areas a on a.tradie_id = p.id
     left join tradie_trades t on t.tradie_id = p.id
     where p.listing_status = 'active'
       and p.is_sample = false
       and u.is_demo = false
       and p.job_alert_channel <> 'off'
       and exists (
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
     group by p.id, u.email, u.phone`,
  );

  const copy = alertCopy(job);
  let delivered = 0;
  for (const recipient of recipients) {
    if (!recipient.trades.includes(job.trade_slug)) continue;
    if (
      !jobMatchesWorkArea({
        jobRegion: job.region,
        jobSuburb: job.suburb,
        jobCountry: job.country,
        jobWorkMode: job.work_mode,
        serviceRegions: recipient.regions,
        radiusKm: recipient.radius_km,
      })
    ) {
      continue;
    }

    const channels: Array<"email" | "sms"> = [];
    if (recipient.channel === "email" || recipient.channel === "both") channels.push("email");
    if (
      smsAllowed &&
      (recipient.channel === "sms" || recipient.channel === "both") &&
      recipient.verification_status === "Compliance Checked" &&
      isValidMobilePhone(recipient.phone)
    ) {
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
      if (channel === "sms" && (await smsCapReached(job.id, recipient.tradie_id))) {
        await sql(
          `insert into job_alert_deliveries (job_id, tradie_id, channel, destination, status, detail)
           values ($1,$2,$3,$4,'skipped','SMS alert cap reached.')
           on conflict (job_id, tradie_id, channel) do nothing`,
          [job.id, recipient.tradie_id, channel, destination],
        );
        continue;
      }
      const result = channel === "email" ? await sendEmail(destination, copy.subject, copy.text) : await sendSms(destination, copy.text);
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
