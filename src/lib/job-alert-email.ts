import { customerFirstName } from "./customer-name";
import { escapeHtml } from "./html";
import { appBaseUrl } from "./lead-delivery";
import { redactPublicContactDetails } from "./public-jobs";
import { quoteIncludeFromJob, quoteIncludeLabels, type QuoteIncludeKey } from "./quote-include";
import type { Job } from "./types";

export { customerFirstName };

export const JOB_ALERT_EMAIL_PER_JOB = 40;
export const JOB_ALERT_EMAIL_PER_TRADIE_DAY = 20;
export const JOB_ALERT_EMAIL_PER_DAY = 400;

const UNSUBSCRIBE_TOKEN_PATTERN = /^[a-f0-9]{48}$/;

export function isJobAlertUnsubscribeToken(value: unknown): value is string {
  return typeof value === "string" && UNSUBSCRIBE_TOKEN_PATTERN.test(value);
}

export function jobAlertQuoteUrl(jobId: string): string {
  return `${appBaseUrl()}/jobs/${jobId}`;
}

export function jobAlertSettingsUrl(): string {
  return `${appBaseUrl()}/tradie/profile#job-alerts`;
}

export function jobAlertUnsubscribePageUrl(token: string): string {
  return `${appBaseUrl()}/job-alerts/unsubscribe?token=${encodeURIComponent(token)}`;
}

export function jobAlertUnsubscribeApiUrl(token: string): string {
  return `${appBaseUrl()}/api/job-alerts/unsubscribe?token=${encodeURIComponent(token)}`;
}

export function jobAlertEmailEnabled(channel: string | null | undefined, emailEnabled: boolean | null | undefined): boolean {
  if (emailEnabled === false) return false;
  return channel === "email" || channel === "both";
}

export function channelAfterEmailUnsubscribe(channel: string | null | undefined): "off" | "sms" {
  return channel === "sms" || channel === "both" ? "sms" : "off";
}

export function urgencyLabel(urgency: Job["urgency"] | string | null | undefined): string {
  switch (urgency) {
    case "urgent":
      return "Urgent";
    case "this_week":
      return "This week";
    case "flexible":
      return "Flexible timing";
    default:
      return "Flexible timing";
  }
}

export type JobAlertEmailInput = {
  job: Pick<Job, "id" | "title" | "description" | "suburb" | "region" | "urgency" | "quote_include">;
  customerName?: string | null;
  unsubscribeToken: string;
};

export type JobAlertEmailCopy = {
  subject: string;
  text: string;
  html: string;
  headers: Record<string, string>;
};

function safeJobText(value: string, max: number): string {
  return redactPublicContactDetails(value).replace(/\s+/g, " ").trim().slice(0, max);
}

export function jobAlertEmailCopy(input: JobAlertEmailInput): JobAlertEmailCopy {
  const firstName = customerFirstName(input.customerName);
  const title = safeJobText(input.job.title, 120) || "New job";
  const suburb = safeJobText(input.job.suburb, 80);
  const region = safeJobText(input.job.region, 80);
  const place = [suburb, region].filter(Boolean).join(", ");
  const details = safeJobText(input.job.description, 600);
  const timing = urgencyLabel(input.job.urgency);
  const include = quoteIncludeLabels(quoteIncludeFromJob(input.job.quote_include) as QuoteIncludeKey[]);
  const quoteUrl = jobAlertQuoteUrl(input.job.id);
  const settingsUrl = jobAlertSettingsUrl();
  const unsubscribeUrl = jobAlertUnsubscribePageUrl(input.unsubscribeToken);
  const unsubscribeApi = jobAlertUnsubscribeApiUrl(input.unsubscribeToken);

  const subject = `New job: ${title}${place ? ` in ${place}` : ""}`;
  const text = [
    "A matching job was posted on Uber Tradies.",
    `Customer: ${firstName}`,
    place ? `Where: ${place}` : "",
    `What they need: ${title}`,
    details ? `Job details: ${details}` : "",
    `When: ${timing}`,
    "Please include in your quote:",
    ...include.map((item) => `- ${item}`),
    `Open this job to quote (sign-in required): ${quoteUrl}`,
    `Job not relevant? Update your trades and areas: ${settingsUrl}`,
    `Unsubscribe from job alert emails: ${unsubscribeUrl}`,
    "Customer phone numbers and email addresses stay hidden until you unlock the lead.",
  ]
    .filter(Boolean)
    .join("\n");

  const includeHtml = include.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  const html = `<!doctype html>
<html>
  <body style="font-family:Arial,sans-serif;line-height:1.5;color:#1b1b1b;">
    <p>A matching job was posted on Uber Tradies.</p>
    <p><strong>Customer:</strong> ${escapeHtml(firstName)}</p>
    ${place ? `<p><strong>Where:</strong> ${escapeHtml(place)}</p>` : ""}
    <p><strong>What they need:</strong> ${escapeHtml(title)}</p>
    ${details ? `<p><strong>Job details:</strong> ${escapeHtml(details)}</p>` : ""}
    <p><strong>When:</strong> ${escapeHtml(timing)}</p>
    <p><strong>Please include in your quote:</strong></p>
    <ul>${includeHtml}</ul>
    <p>
      <a href="${escapeHtml(quoteUrl)}" style="display:inline-block;background:#1f4d3a;color:#ffffff;text-decoration:none;padding:12px 18px;border-radius:8px;font-weight:bold;">
        Open this job to quote
      </a>
    </p>
    <p>Sign in is required to view the job and send a quote.</p>
    <p><a href="${escapeHtml(settingsUrl)}">Job not relevant? Update your trades and areas</a></p>
    <p><a href="${escapeHtml(unsubscribeUrl)}">Unsubscribe from job alert emails</a></p>
    <p>Customer phone numbers and email addresses stay hidden until you unlock the lead.</p>
  </body>
</html>`;

  return {
    subject,
    text,
    html,
    headers: {
      "List-Unsubscribe": `<${unsubscribeApi}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}
