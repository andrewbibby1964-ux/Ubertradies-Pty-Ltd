import { OPERATOR } from "./entity";
import { toE164 } from "./phone";

export type NotifyResult = {
  status: "sent" | "queued_provider_not_configured" | "failed";
  detail: string;
};

const APPROVED_SENDER = "Ubertradies <notifications@ubertradies.site>";
const APPROVED_SENDER_DOMAINS = ["ubertradies.site", "ubertradies.org"] as const;
const REPLY_TO = OPERATOR.emails.operations;

function senderAddress(from: string): string {
  return from.includes("<") ? from.slice(from.indexOf("<") + 1, from.indexOf(">")).trim() : from;
}

function isApprovedSenderAddress(address: string): boolean {
  const domain = address.toLowerCase().split("@").pop();
  return APPROVED_SENDER_DOMAINS.some((approved) => domain === approved);
}

function brandedSender(from: string, address: string): string {
  if (!from.includes("<")) return `Ubertradies <${address}>`;
  const display = from.slice(0, from.indexOf("<")).trim().replace(/^"|"$/g, "");
  if (/^uber[\s\-_]*tradies$/i.test(display)) {
    return `Ubertradies <${address}>`;
  }
  return from;
}

export function approvedFromEmail(value: string | undefined): string {
  const from = value?.trim() || APPROVED_SENDER;
  const address = senderAddress(from);
  if (!isApprovedSenderAddress(address) || /gmail\.com/i.test(from)) {
    return APPROVED_SENDER;
  }
  return brandedSender(from, address);
}

export function emailProviderConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function smsProviderConfigured(): boolean {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID?.trim() &&
      process.env.TWILIO_AUTH_TOKEN?.trim() &&
      process.env.TWILIO_FROM_NUMBER?.trim(),
  );
}

export type SendEmailOptions = {
  html?: string;
  headers?: Record<string, string>;
};

export async function sendEmail(
  to: string,
  subject: string,
  text: string,
  options?: SendEmailOptions,
): Promise<NotifyResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = approvedFromEmail(process.env.LEAD_DELIVERY_FROM_EMAIL || process.env.JOB_ALERT_FROM_EMAIL);
  if (!apiKey) {
    return {
      status: "queued_provider_not_configured",
      detail: "Email provider is not connected. The lead details stay on this page.",
    };
  }
  try {
    const payload: Record<string, unknown> = { from, to: [to], subject, text, reply_to: REPLY_TO };
    if (options?.html) payload.html = options.html;
    if (options?.headers && Object.keys(options.headers).length > 0) payload.headers = options.headers;
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) return { status: "failed", detail: `Email provider returned ${response.status}` };
    return { status: "sent", detail: "Email sent." };
  } catch (error) {
    return { status: "failed", detail: error instanceof Error ? error.message : "Email send failed." };
  }
}

export async function sendSms(to: string, text: string): Promise<NotifyResult> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const from = toE164(process.env.TWILIO_FROM_NUMBER) || process.env.TWILIO_FROM_NUMBER?.trim();
  const destination = toE164(to);
  if (!accountSid || !authToken || !from) {
    return {
      status: "queued_provider_not_configured",
      detail: "SMS provider is not connected. The lead details stay on this page.",
    };
  }
  if (!destination) return { status: "failed", detail: "Enter a valid mobile phone number for SMS." };
  try {
    const body = new URLSearchParams({ To: destination, From: from, Body: text });
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
      method: "POST",
      headers: {
        authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body,
    });
    if (!response.ok) return { status: "failed", detail: `SMS provider returned ${response.status}` };
    return { status: "sent", detail: "SMS sent." };
  } catch (error) {
    return { status: "failed", detail: error instanceof Error ? error.message : "SMS send failed." };
  }
}
