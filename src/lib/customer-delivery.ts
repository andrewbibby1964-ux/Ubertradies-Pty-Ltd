import { quoteLimitReachedNotice } from "./contact";
import { sql, sqlOne } from "./db";
import { OPERATOR } from "./entity";
import {
  JOB_ALERT_SMS_PER_CUSTOMER_DAY,
  JOB_ALERT_SMS_PER_DAY,
  JOB_ALERT_SMS_PER_IP_DAY,
} from "./job-alerts";
import {
  appBaseUrl,
  channelsForLeadDelivery,
  normalizeLeadDeliveryChannel,
  persistLeadDeliveryPreference,
  validateLeadDeliveryChoice,
  type LeadDeliveryChannel,
  type LeadDeliveryRecord,
  type LeadDeliveryStatus,
} from "./lead-delivery";
import { sendEmail, sendSms } from "./notify";
import { isValidMobilePhone, toE164 } from "./phone";
import type { Job } from "./types";

export const CUSTOMER_DELIVERY_EVENTS = [
  "job_posted",
  "quote_received",
  "booking_accepted",
  "status_updated",
  "quote_limit_reached",
] as const;
export type CustomerDeliveryEvent = (typeof CUSTOMER_DELIVERY_EVENTS)[number];

export type CustomerDeliveryReport = {
  channel: LeadDeliveryChannel;
  event: CustomerDeliveryEvent;
  deliveries: LeadDeliveryRecord[];
};

export function customerDeliveryCopy(input: {
  event: CustomerDeliveryEvent;
  job: Pick<Job, "id" | "title" | "suburb" | "region" | "status" | "quote_count" | "max_quotes">;
  extra?: string;
}): { subject: string; text: string; sms: string } {
  const place = [input.job.suburb, input.job.region].filter(Boolean).join(", ");
  const link = `${appBaseUrl()}/jobs/${input.job.id}`;
  const heading = customerEventHeading(input.event, input.job.status, input.job);
  const subject = `${heading}: ${input.job.title}`;
  const text = [
    `${OPERATOR.legalName} (ABN ${OPERATOR.abn}, ACN ${OPERATOR.acn})`,
    heading,
    input.job.title,
    place,
    input.extra || "",
    `Open the job: ${link}`,
  ]
    .filter(Boolean)
    .join("\n");
  const sms = [`Ubertradies: ${heading}`, input.job.title, place, link].filter(Boolean).join(" · ");
  return { subject, text, sms };
}

function customerEventHeading(
  event: CustomerDeliveryEvent,
  status?: string,
  job?: Pick<Job, "quote_count" | "max_quotes">,
): string {
  switch (event) {
    case "job_posted":
      return "Your job request is posted";
    case "quote_received":
      return "A provider accepted your lead and sent a quote";
    case "booking_accepted":
      return "You accepted a quote and connected with the provider";
    case "status_updated":
      return `Job status updated to ${status || "the next step"}`;
    case "quote_limit_reached": {
      const quoteCount = job?.quote_count ?? job?.max_quotes ?? 3;
      const maxQuotes = job?.max_quotes ?? quoteCount;
      return quoteLimitReachedNotice(quoteCount, maxQuotes);
    }
    default: {
      const exhaustive: never = event;
      return exhaustive;
    }
  }
}

/**
 * A confirmed email says nothing about who owns the phone number, so a text needs the number itself to be confirmed.
 * Otherwise anyone could type a stranger's number and have us text them.
 */
async function customerSmsAllowed(userId: string, phone: string | null, job: Job): Promise<{ ok: boolean; detail: string }> {
  const customer = await sqlOne<{
    phone: string | null;
    phone_verified_at: string | null;
  }>(
    `select phone, phone_verified_at::text as phone_verified_at
     from users where id = $1`,
    [userId],
  );
  if (!customer?.phone_verified_at || !customer.phone || toE164(customer.phone) !== toE164(phone)) {
    return { ok: false, detail: "SMS needs a confirmed mobile number. This update was sent by email." };
  }
  const counts = await sqlOne<{ customer_n: string; ip_n: string; day_n: string }>(
    `select
       (
         (select count(*) from customer_deliveries where user_id = $1 and channel = 'sms' and status in ('sent', 'queued_provider_not_configured') and created_at >= now() - interval '1 day')
         + (select count(*) from job_alert_deliveries d join jobs j on j.id = d.job_id where j.customer_id = $1 and d.channel = 'sms' and d.status in ('sent', 'queued') and d.created_at >= now() - interval '1 day')
       )::text as customer_n,
       (
         (select count(*) from customer_deliveries d join jobs j on j.id = d.job_id where $2 <> '' and j.posted_ip = $2 and d.channel = 'sms' and d.status in ('sent', 'queued_provider_not_configured') and d.created_at >= now() - interval '1 day')
         + (select count(*) from job_alert_deliveries d join jobs j on j.id = d.job_id where $2 <> '' and j.posted_ip = $2 and d.channel = 'sms' and d.status in ('sent', 'queued') and d.created_at >= now() - interval '1 day')
       )::text as ip_n,
       (
         (select count(*) from customer_deliveries where channel = 'sms' and status in ('sent', 'queued_provider_not_configured') and created_at >= now() - interval '1 day')
         + (select count(*) from job_alert_deliveries where channel = 'sms' and status in ('sent', 'queued') and created_at >= now() - interval '1 day')
       )::text as day_n`,
    [userId, job.posted_ip ?? ""],
  );
  if (Number(counts?.customer_n ?? 0) >= JOB_ALERT_SMS_PER_CUSTOMER_DAY) {
    return { ok: false, detail: "Daily SMS limit reached for this customer. This update was sent by email." };
  }
  if (Number(counts?.ip_n ?? 0) >= JOB_ALERT_SMS_PER_IP_DAY) {
    return { ok: false, detail: "Daily SMS limit reached for this network. This update was sent by email." };
  }
  if (Number(counts?.day_n ?? 0) >= JOB_ALERT_SMS_PER_DAY) {
    return { ok: false, detail: "Daily SMS limit reached. This update was sent by email." };
  }
  return { ok: true, detail: "" };
}

function customerDeliveryChannels(
  channel: LeadDeliveryChannel,
  event: CustomerDeliveryEvent,
  smsAllowed: boolean,
): Array<"email" | "sms"> {
  const requested = channelsForLeadDelivery(channel);
  const wantsSms = requested.includes("sms");
  const wantsEmail = requested.includes("email") || event === "job_posted" || (wantsSms && !smsAllowed);
  const channels: Array<"email" | "sms"> = [];
  if (wantsEmail) channels.push("email");
  if (wantsSms && smsAllowed) channels.push("sms");
  return channels.length > 0 ? channels : ["email"];
}

export async function notifyCustomer(input: {
  job: Job;
  userId: string;
  email: string;
  phone: string | null;
  channel?: unknown;
  event: CustomerDeliveryEvent;
  extra?: string;
  skipSend?: boolean;
}): Promise<CustomerDeliveryReport> {
  const channel = normalizeLeadDeliveryChannel(input.channel ?? input.job.customer_delivery_channel);
  const copy = customerDeliveryCopy({ event: input.event, job: input.job, extra: input.extra });
  const deliveries: LeadDeliveryRecord[] = [];
  const smsGate = input.skipSend ? { ok: false, detail: "Sample and demo jobs stay on this page and are not sent." } : await customerSmsAllowed(input.userId, input.phone, input.job);
  const deliveryChannels = customerDeliveryChannels(channel, input.event, smsGate.ok);

  if (!input.skipSend && channelsForLeadDelivery(channel).includes("sms") && !smsGate.ok) {
    await sql(
      `insert into customer_deliveries (job_id, user_id, event, channel, destination, status, detail)
       values ($1,$2,$3,'sms',$4,'skipped',$5)`,
      [input.job.id, input.userId, input.event, toE164(input.phone) || input.phone || "", smsGate.detail],
    );
    deliveries.push({
      channel: "sms",
      destination: toE164(input.phone) || input.phone || "",
      status: "skipped",
      detail: smsGate.detail,
    });
  }

  for (const deliveryChannel of deliveryChannels) {
    const destination = deliveryChannel === "email" ? input.email : toE164(input.phone) || input.phone || "";
    let result: { status: LeadDeliveryStatus; detail: string };
    if (input.skipSend) {
      result = { status: "skipped", detail: "Sample and demo jobs stay on this page and are not sent." };
    } else if (deliveryChannel === "sms" && !isValidMobilePhone(input.phone)) {
      result = { status: "skipped", detail: "SMS needs a valid mobile phone number." };
    } else if (!destination) {
      result = {
        status: "failed",
        detail: deliveryChannel === "sms" ? "No mobile phone number is saved for SMS." : "No email address is saved.",
      };
    } else if (deliveryChannel === "email") {
      const verified = await sqlOne<{ email_verified_at: string | null }>(
        `select email_verified_at::text as email_verified_at from users where id = $1`,
        [input.userId],
      );
      result = verified?.email_verified_at
        ? await sendEmail(destination, copy.subject, copy.text)
        : { status: "skipped", detail: "Email needs a verified address." };
    } else {
      result = await sendSms(destination, copy.sms);
    }

    await sql(
      `insert into customer_deliveries (job_id, user_id, event, channel, destination, status, detail)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [input.job.id, input.userId, input.event, deliveryChannel, destination, result.status, result.detail],
    );
    deliveries.push({ channel: deliveryChannel, destination, status: result.status, detail: result.detail });
  }

  return { channel, event: input.event, deliveries };
}

export async function loadCustomerContact(userId: string): Promise<{
  email: string;
  phone: string | null;
  lead_delivery_channel: LeadDeliveryChannel;
  is_demo: boolean;
} | null> {
  const row = await sqlOne<{
    email: string;
    phone: string | null;
    lead_delivery_channel: string | null;
    is_demo: boolean;
  }>(`select email, phone, lead_delivery_channel, is_demo from users where id = $1`, [userId]);
  if (!row) return null;
  return {
    email: row.email,
    phone: row.phone,
    lead_delivery_channel: normalizeLeadDeliveryChannel(row.lead_delivery_channel),
    is_demo: row.is_demo,
  };
}

export async function saveCustomerDeliveryChoice(input: {
  userId: string;
  jobId?: string;
  channel: LeadDeliveryChannel;
  phone?: string | null;
}): Promise<void> {
  await persistLeadDeliveryPreference({ userId: input.userId, channel: input.channel });
  if (input.phone) {
    await sql(
      `update users
       set phone = $2,
           phone_verified_at = case when phone is distinct from $2 then null else phone_verified_at end
       where id = $1`,
      [input.userId, input.phone],
    );
  }
  if (input.jobId) {
    await sql(`update jobs set customer_delivery_channel = $2, updated_at = now() where id = $1`, [
      input.jobId,
      input.channel,
    ]);
  }
}

export { validateLeadDeliveryChoice, normalizeLeadDeliveryChannel };
