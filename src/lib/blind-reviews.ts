export const REVIEW_PUBLISH_DAYS = 14;
export const REVIEW_REMINDER_DAYS = [3, 10] as const;

export type ReviewerRole = "customer" | "tradie";

export function reviewWindowEndsAt(completedAt: Date | string): Date {
  const start = completedAt instanceof Date ? completedAt : new Date(completedAt);
  return new Date(start.getTime() + REVIEW_PUBLISH_DAYS * 24 * 60 * 60 * 1000);
}

export function reviewsAreDue(completedAt: Date | string | null | undefined, now = new Date()): boolean {
  if (!completedAt) return false;
  return now.getTime() >= reviewWindowEndsAt(completedAt).getTime();
}

export function shouldPublishReviews(input: {
  customerSubmitted: boolean;
  tradieSubmitted: boolean;
  completedAt: Date | string | null | undefined;
  now?: Date;
}): boolean {
  if (input.customerSubmitted && input.tradieSubmitted) return true;
  return reviewsAreDue(input.completedAt, input.now);
}

export function reminderDayDue(completedAt: Date | string, now = new Date()): 3 | 10 | null {
  const start = completedAt instanceof Date ? completedAt : new Date(completedAt);
  const elapsedDays = (now.getTime() - start.getTime()) / (24 * 60 * 60 * 1000);
  if (elapsedDays >= 10 && elapsedDays < 14) return 10;
  if (elapsedDays >= 3 && elapsedDays < 10) return 3;
  return null;
}

export function canEditReview(publishedAt: string | Date | null | undefined): boolean {
  return !publishedAt;
}
