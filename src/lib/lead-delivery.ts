import { sql } from "./db";
import { OPERATOR } from "./entity";
import { sendEmail, sendSms, type NotifyResult } from "./notify";
import { isValidEmailAddress, isValidMobilePhone, toE164 } from "./phone";
import { redactPublicContactDetails } from "./public-jobs";
import type { Job } from "./types";

export const LEAD_DELIVERY_CHANNELS = ["email", "sms", "both"] as const;
export type LeadDeliveryChannel = (typeof LEAD_DELIVERY_CHANNELS)[number];
export type LeadDeliveryStatus = NotifyResult["status"] | "skipped";

export type LeadDeliveryRecord = {
  channel: "email" | "sms";
  destination: string;
  status: LeadDeliveryStatus;
  detail: string;
};

export type LeadDeliveryReport = {
  channel: LeadDeliveryChannel;
  deliveries: LeadDeliveryRecord[];
};

export function normalizeLeadDeliveryChannel(value: unknown): LeadDeliveryChannel {
  return LEAD_DELIVERY_CHANNELS.includes(value as LeadDeliveryChannel) ? (value as LeadDeliveryChannel) : "email";
}

export function channelsForLeadDelivery(channel: LeadDeliveryChannel): Array<"email" | "sms"> {
  if (channel === "both") return ["email", "sms"];
  return [channel];
}

export function validateLeadDeliveryChoice(input: {
  channel: unknown;
  email?: string | null;
  phone?: string | null;
}): { ok: true; channel: LeadDeliveryChannel } | { ok: false; error: string; field: "email" | "phone" | "channel" } {
  const channel = normalizeLeadDeliveryChannel(input.channel);
  if (input.channel != null && input.channel !== "" && !LEAD_DELIVERY_CHANNELS.includes(input.channel as LeadDeliveryChannel)) {
    return { ok: false, error: "Choose Email, SMS, or Both for lead delivery.", field: "channel" };
  }
  if ((channel === "email" || channel === "both") && !isValidEmailAddress(input.email)) {
    return { ok: false, error: "A valid email address is required to send this lead by email.", field: "email" };
  }
  if ((channel === "sms" || channel === "both") && !isValidMobilePhone(input.phone)) {
    return {
      ok: false,
      error: "Enter a valid mobile phone number, such as 04xx xxx xxx or +61 4xx xxx xxx.",
      field: "phone",
    };
  }
  return { ok: true, channel };
}

export function leadDeliveryCopy(input: {
  job: Pick<Job, "id" | "title" | "suburb" | "region" | "description" | "customer_name" | "customer_email" | "customer_phone">;
  includeContact: boolean;
}): { subject: string; text: string; sms: string } {
  const place = [input.job.suburb, input.job.region].filter(Boolean).join(", ");
  const link = `${appBaseUrl()}/jobs/${input.job.id}`;
  const contactLines = input.includeContact
    ? [
        `Customer: ${input.job.customer_name || "Client"}`,
        input.job.customer_phone ? `Phone: ${input.job.customer_phone}` : "",
        input.job.customer_email ? `Email: ${input.job.customer_email}` : "",
      ].filter(Boolean)
    : ["Customer contact details unlock on the job page after this lead is accepted."];
  const title = input.includeContact ? input.job.title : redactPublicContactDetails(input.job.title);
  const description = input.includeContact
    ? input.job.description.slice(0, 600)
    : redactPublicContactDetails(input.job.description).slice(0, 600);
  const subject = `Lead accepted: ${title}`;
  const text = [
    `${OPERATOR.legalName} (ABN ${OPERATOR.abn}, ACN ${OPERATOR.acn})`,
    `You accepted this Ubertradies lead.`,
    title,
    place,
    description,
    ...contactLines,
    `Open the lead: ${link}`,
  ].join("\n");
  const sms = [
    `Ubertradies lead accepted: ${title}`,
    place,
    input.includeContact && input.job.customer_phone ? `Customer ${input.job.customer_phone}` : "",
    link,
  ]
    .filter(Boolean)
    .join(" · ");
  return { subject, text, sms };
}

export function appBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://ubertradies.site";
  return raw.replace(/\/$/, "");
}

export async function persistLeadDeliveryPreference(input: {
  userId: string;
  tradieId?: string | null;
  channel: LeadDeliveryChannel;
}): Promise<void> {
  await sql(`update users set lead_delivery_channel = $2 where id = $1`, [input.userId, input.channel]);
  if (input.tradieId) {
    await sql(`update tradie_profiles set lead_delivery_channel = $2, updated_at = now() where id = $1`, [
      input.tradieId,
      input.channel,
    ]);
  }
}

export async function recordLeadUnlockChannel(jobId: string, userId: string, channel: LeadDeliveryChannel): Promise<void> {
  await sql(`update lead_unlocks set delivery_channel = $3 where job_id = $1 and user_id = $2`, [jobId, userId, channel]);
}

export async function deliverAcceptedLead(input: {
  job: Job;
  userId: string;
  email: string;
  phone: string | null;
  channel: LeadDeliveryChannel;
  includeContact: boolean;
  skipSend?: boolean;
}): Promise<LeadDeliveryReport> {
  const copy = leadDeliveryCopy({ job: input.job, includeContact: input.includeContact });
  const deliveries: LeadDeliveryRecord[] = [];

  for (const channel of channelsForLeadDelivery(input.channel)) {
    const destination = channel === "email" ? input.email : toE164(input.phone) || input.phone || "";
    let result: { status: LeadDeliveryStatus; detail: string };
    if (input.skipSend) {
      result = { status: "skipped", detail: "Sample and demo leads stay on this page and are not sent." };
    } else if (channel === "sms" && !isValidMobilePhone(input.phone)) {
      result = { status: "skipped", detail: "SMS needs a valid mobile phone number." };
    } else if (!destination) {
      result = {
        status: "failed",
        detail: channel === "sms" ? "No mobile phone number is saved for SMS." : "No email address is saved.",
      };
    } else if (channel === "email") {
      result = await sendEmail(destination, copy.subject, copy.text);
    } else {
      result = await sendSms(destination, copy.sms);
    }

    await sql(
      `insert into lead_deliveries (job_id, user_id, channel, destination, status, detail)
       values ($1,$2,$3,$4,$5,$6)
       on conflict (job_id, user_id, channel) do update
         set destination = excluded.destination, status = excluded.status, detail = excluded.detail`,
      [input.job.id, input.userId, channel, destination, result.status, result.detail],
    );
    deliveries.push({ channel, destination, status: result.status, detail: result.detail });
  }

  return { channel: input.channel, deliveries };
}

export function summarizeLeadDelivery(report: LeadDeliveryReport): string {
  const parts = report.deliveries.map((item) => {
    const label = item.channel === "sms" ? "SMS" : "email";
    switch (item.status) {
      case "sent":
        return `Lead details were sent by ${label}.`;
      case "queued_provider_not_configured":
        return `Your ${label} choice was saved. Lead details are shown on this page. Live ${label} delivery starts automatically when the mail or SMS keys are added.`;
      case "failed":
        return `Lead details are shown on this page. ${label} delivery could not be completed.`;
      case "skipped":
        return "Lead details are shown on this page.";
      default: {
        const exhaustive: never = item.status;
        return exhaustive;
      }
    }
  });
  return parts.join(" ");
}
