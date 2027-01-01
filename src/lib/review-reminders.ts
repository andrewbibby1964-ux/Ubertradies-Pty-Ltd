import {
  REVIEW_REMINDER_EMAIL_PER_DAY,
  REVIEW_REMINDER_EMAIL_PER_USER_DAY,
  reminderDayDue,
  type ReviewerRole,
} from "./blind-reviews";
import { sql, sqlOne } from "./db";
import { sendEmail } from "./notify";
import { reviewReminderCopy } from "./review-email";
import { publishAllDueReviews, sentReminderDays } from "./review-store";

type PendingParty = {
  job_id: string;
  job_title: string;
  completed_at: string;
  user_id: string;
  email: string;
  name: string;
  role: ReviewerRole;
  is_demo: boolean;
  is_sample: boolean;
};

async function reminderCapReached(userId: string): Promise<boolean> {
  const counts = await sqlOne<{ user_n: string; day_n: string }>(
    `select
       (select count(*)::text from review_reminder_deliveries where user_id = $1 and status in ('sent', 'queued') and created_at >= now() - interval '1 day') as user_n,
       (select count(*)::text from review_reminder_deliveries where status in ('sent', 'queued') and created_at >= now() - interval '1 day') as day_n`,
    [userId],
  );
  return (
    Number(counts?.user_n ?? 0) >= REVIEW_REMINDER_EMAIL_PER_USER_DAY ||
    Number(counts?.day_n ?? 0) >= REVIEW_REMINDER_EMAIL_PER_DAY
  );
}

async function recordReminder(input: {
  jobId: string;
  userId: string;
  day: number;
  status: string;
  detail: string;
}): Promise<void> {
  await sql(
    `insert into review_reminder_deliveries (job_id, user_id, reminder_day, status, detail)
     values ($1, $2, $3, $4, $5)
     on conflict (job_id, user_id, reminder_day) do nothing`,
    [input.jobId, input.userId, input.day, input.status, input.detail],
  );
}

export async function dispatchReviewReminders(now: Date = new Date()): Promise<{ published: number; sent: number; skipped: number }> {
  const published = await publishAllDueReviews();
  const pending = await sql<PendingParty>(
    `select j.id as job_id, j.title as job_title, coalesce(j.completed_at, j.updated_at)::text as completed_at,
            u.id as user_id, u.email, u.name, 'customer'::text as role, u.is_demo, j.is_sample
     from jobs j
     join users u on u.id = j.customer_id
     where j.status = 'Completed'
       and j.booked_quote_id is not null
       and j.is_sample = false
       and u.is_demo = false
       and u.email not ilike '%@ubertradies.example'
       and not exists (select 1 from reviews r where r.job_id = j.id)
       and not exists (
         select 1 from job_party_reviews pr where pr.job_id = j.id and pr.reviewer_role = 'customer'
       )
     union all
     select j.id as job_id, j.title as job_title, coalesce(j.completed_at, j.updated_at)::text as completed_at,
            tu.id as user_id, tu.email, tu.name, 'tradie'::text as role, tu.is_demo, j.is_sample
     from jobs j
     join quotes q on q.id = j.booked_quote_id
     join tradie_profiles p on p.id = q.tradie_id
     join users tu on tu.id = p.user_id
     join users cu on cu.id = j.customer_id
     where j.status = 'Completed'
       and j.is_sample = false
       and tu.is_demo = false
       and cu.is_demo = false
       and tu.email not ilike '%@ubertradies.example'
       and not exists (
         select 1 from job_party_reviews pr where pr.job_id = j.id and pr.reviewer_role = 'tradie'
       )`,
  );

  let sent = 0;
  let skipped = 0;
  for (const row of pending) {
    const sentDays = await sentReminderDays(row.job_id, row.user_id);
    const day = reminderDayDue({
      completedAt: row.completed_at,
      submitted: false,
      sentDays,
      now,
    });
    if (!day) {
      skipped += 1;
      continue;
    }
    if (await reminderCapReached(row.user_id)) {
      await recordReminder({
        jobId: row.job_id,
        userId: row.user_id,
        day,
        status: "queued",
        detail: "Review reminder rate limit reached.",
      });
      skipped += 1;
      continue;
    }
    const copy = reviewReminderCopy({
      recipientName: row.name,
      role: row.role,
      jobTitle: row.job_title,
      jobId: row.job_id,
      reminderDay: day,
    });
    const result = await sendEmail(row.email, copy.subject, copy.text, { html: copy.html });
    await recordReminder({
      jobId: row.job_id,
      userId: row.user_id,
      day,
      status: result.status === "sent" ? "sent" : result.status === "queued_provider_not_configured" ? "queued" : "failed",
      detail: result.detail,
    });
    if (result.status === "sent") sent += 1;
    else skipped += 1;
  }
  return { published, sent, skipped };
}
