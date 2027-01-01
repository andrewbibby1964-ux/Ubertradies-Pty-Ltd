export const REVIEW_PUBLISH_DAYS = 14;
export const REVIEW_REMINDER_DAYS = [3, 10] as const;
export type ReviewReminderDay = (typeof REVIEW_REMINDER_DAYS)[number];
export type ReviewerRole = "customer" | "tradie";

export const REVIEW_REMINDER_EMAIL_PER_DAY = 400;
export const REVIEW_REMINDER_EMAIL_PER_USER_DAY = 4;

const DAY_MS = 24 * 60 * 60 * 1000;

export function parseReviewTimestamp(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function reviewAgeDays(completedAt: string | Date | null | undefined, now: Date = new Date()): number | null {
  const completed = parseReviewTimestamp(completedAt);
  if (!completed) return null;
  return (now.getTime() - completed.getTime()) / DAY_MS;
}

export function reviewPublishDeadline(completedAt: string | Date | null | undefined): Date | null {
  const completed = parseReviewTimestamp(completedAt);
  if (!completed) return null;
  return new Date(completed.getTime() + REVIEW_PUBLISH_DAYS * DAY_MS);
}

export function reviewsShouldPublish(input: {
  customerSubmitted: boolean;
  tradieSubmitted: boolean;
  completedAt: string | Date | null | undefined;
  now?: Date;
}): boolean {
  if (input.customerSubmitted && input.tradieSubmitted) return true;
  const age = reviewAgeDays(input.completedAt, input.now ?? new Date());
  return age != null && age >= REVIEW_PUBLISH_DAYS;
}

export function reviewIsPublished(publishedAt: string | Date | null | undefined): boolean {
  return parseReviewTimestamp(publishedAt) != null;
}

export function canSeeCounterpartReview(input: {
  published: boolean;
  viewerIsParty: boolean;
  viewerIsOperator?: boolean;
}): boolean {
  if (input.viewerIsOperator) return true;
  return input.published && input.viewerIsParty;
}

export function reviewWindowClosed(completedAt: string | Date | null | undefined, now: Date = new Date()): boolean {
  const age = reviewAgeDays(completedAt, now);
  return age != null && age >= REVIEW_PUBLISH_DAYS;
}

export function canEditOwnReview(input: { submitted: boolean; published: boolean; windowClosed?: boolean }): boolean {
  return input.submitted && !input.published && !input.windowClosed;
}

export function canSubmitReview(input: {
  completed: boolean;
  alreadySubmitted: boolean;
  windowClosed: boolean;
}): boolean {
  return input.completed && !input.alreadySubmitted && !input.windowClosed;
}

export function reminderDayDue(input: {
  completedAt: string | Date | null | undefined;
  submitted: boolean;
  sentDays: readonly number[];
  now?: Date;
}): ReviewReminderDay | null {
  if (input.submitted) return null;
  const age = reviewAgeDays(input.completedAt, input.now ?? new Date());
  if (age == null || age >= REVIEW_PUBLISH_DAYS) return null;
  if (age >= 10 && !input.sentDays.includes(10)) return 10;
  if (age >= 3 && age < 10 && !input.sentDays.includes(3)) return 3;
  return null;
}

export function isReviewerRole(value: unknown): value is ReviewerRole {
  return value === "customer" || value === "tradie";
}
