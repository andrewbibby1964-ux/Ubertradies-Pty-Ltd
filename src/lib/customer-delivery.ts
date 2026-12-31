import { sql, sqlOne } from "./db";
import { OPERATOR } from "./entity";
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

export const CUSTOMER_DELIVERY_EVENTS = ["job_posted", "quote_received", "booking_accepted", "status_updated"] as const;
export type CustomerDeliveryEvent = (typeof CUSTOMER_DELIVERY_EVENTS)[number];

export type CustomerDeliveryReport = {
  channel: LeadDeliveryChannel;
  event: CustomerDeliveryEvent;
  deliveries: LeadDeliveryRecord[];
};

export function customerDeliveryCopy(input: {
  event: CustomerDeliveryEvent;
  job: Pick<Job, "id" | "title" | "suburb" | "region" | "status">;
  extra?: string;
}): { subject: string; text: string; sms: string } {
  const place = [input.job.suburb, input.job.region].filter(Boolean).join(", ");
  const link = `${appBaseUrl()}/jobs/${input.job.id}`;
  const heading = customerEventHeading(input.event, input.job.status);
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
  const sms = [`Uber Tradies: ${heading}`, input.job.title, place, link].filter(Boolean).join(" · ");
  return { subject, text, sms };
}

function customerEventHeading(event: CustomerDeliveryEvent, status?: string): string {
  switch (event) {
    case "job_posted":
      return "Your job request is posted";
    case "quote_received":
      return "A provider accepted your lead and sent a quote";
    case "booking_accepted":
      return "You accepted a quote and connected with the provider";
    case "status_updated":
      return `Job status updated to ${status || "the next step"}`;
    default: {
      const exhaustive: never = event;
      return exhaustive;
    }
  }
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

  for (const deliveryChannel of channelsForLeadDelivery(channel)) {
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
      result = await sendEmail(destination, copy.subject, copy.text);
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
    await sql(`update users set phone = $2 where id = $1`, [input.userId, input.phone]);
  }
  if (input.jobId) {
    await sql(`update jobs set customer_delivery_channel = $2, updated_at = now() where id = $1`, [
      input.jobId,
      input.channel,
    ]);
  }
}

export { validateLeadDeliveryChoice, normalizeLeadDeliveryChannel };
