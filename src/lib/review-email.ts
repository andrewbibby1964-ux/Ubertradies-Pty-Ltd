import { customerFirstName } from "./customer-name";
import { escapeHtml } from "./html";
import { appBaseUrl } from "./lead-delivery";
import type { ReviewReminderDay, ReviewerRole } from "./blind-reviews";

export type ReviewReminderCopy = {
  subject: string;
  text: string;
  html: string;
};

export function reviewReminderCopy(input: {
  recipientName?: string | null;
  role: ReviewerRole;
  jobTitle: string;
  jobId: string;
  reminderDay: ReviewReminderDay;
}): ReviewReminderCopy {
  const firstName = customerFirstName(input.recipientName);
  const title = input.jobTitle.replace(/\s+/g, " ").trim().slice(0, 120) || "your completed job";
  const link = `${appBaseUrl()}/jobs/${input.jobId}`;
  const counterpart = input.role === "customer" ? "the provider" : "the customer";
  const subject =
    input.reminderDay === 3
      ? `Reminder: leave a blind review for ${title}`
      : `Last reminder: your review for ${title} is still open`;
  const text = [
    `Hi ${firstName},`,
    "",
    `The job "${title}" is complete. Please leave a review of ${counterpart}.`,
    "Reviews stay hidden until both sides submit, or until 14 days after completion. Then both reviews publish together.",
    `Open the job: ${link}`,
    "",
    "Uber Tradies",
  ].join("\n");
  const html = [
    `<p>Hi ${escapeHtml(firstName)},</p>`,
    `<p>The job "${escapeHtml(title)}" is complete. Please leave a review of ${escapeHtml(counterpart)}.</p>`,
    "<p>Reviews stay hidden until both sides submit, or until 14 days after completion. Then both reviews publish together.</p>",
    `<p><a href="${escapeHtml(link)}">Open the job</a></p>`,
    "<p>Uber Tradies</p>",
  ].join("");
  return { subject, text, html };
}
