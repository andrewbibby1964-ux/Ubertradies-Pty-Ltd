import {
  REVIEW_REMINDER_EMAIL_PER_DAY,
  REVIEW_REMINDER_EMAIL_PER_USER_DAY,
  reminderDayDue,
  type ReviewerRole,
} from "./blind-reviews";
import { sql, withTransaction } from "./db";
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

const REMINDER_CAP_LOCK = 7272791;

async function reserveReminderWithinCap(jobId: string, userId: string, day: number): Promise<boolean> {
  return withTransaction(async (query) => {
    await query(`select pg_advisory_xact_lock($1)`, [REMINDER_CAP_LOCK]);
    const counts = await query<{ user_n: string; day_n: string }>(
      `select
         (select count(*)::text from review_reminder_deliveries where user_id = $1 and status in ('sent', 'reserved') and created_at >= now() - interval '1 day') as user_n,
         (select count(*)::text from review_reminder_deliveries where status in ('sent', 'reserved') and created_at >= now() - interval '1 day') as day_n`,
      [userId],
    );
    const capped =
      Number(counts[0]?.user_n ?? 0) >= REVIEW_REMINDER_EMAIL_PER_USER_DAY ||
      Number(counts[0]?.day_n ?? 0) >= REVIEW_REMINDER_EMAIL_PER_DAY;
    if (capped) return false;
    const reserved = await query<{ id: string }>(
      `insert into review_reminder_deliveries (job_id, user_id, reminder_day, status, detail)
       values ($1, $2, $3, 'reserved', 'reserved for send')
       on conflict (job_id, user_id, reminder_day) do update set
         status = 'reserved',
         detail = 'reserved for send',
         created_at = now()
       where review_reminder_deliveries.status in ('failed', 'queued', 'skipped')
          or (review_reminder_deliveries.status = 'reserved' and review_reminder_deliveries.created_at < now() - interval '10 minutes')
       returning id`,
      [jobId, userId, day],
    );
    return Boolean(reserved[0]);
  });
}

async function finishReminder(input: {
  jobId: string;
  userId: string;
  day: number;
  status: string;
  detail: string;
}): Promise<void> {
  await sql(
    `update review_reminder_deliveries
     set status = $4, detail = $5, created_at = now()
     where job_id = $1 and user_id = $2 and reminder_day = $3 and status = 'reserved'`,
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
       and (j.completion_confirmed_at is not null or j.completion_auto_at is not null)
       and j.booked_quote_id is not null
       and j.is_sample = false
       and u.is_demo = false
       and u.email not ilike '%@ubertradies.example'
       and coalesce(j.completed_at, j.updated_at) >= $1::timestamptz - interval '14 days'
       and coalesce(j.completed_at, j.updated_at) <= $1::timestamptz - interval '3 days'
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
       and (j.completion_confirmed_at is not null or j.completion_auto_at is not null)
       and j.is_sample = false
       and tu.is_demo = false
       and cu.is_demo = false
       and tu.email not ilike '%@ubertradies.example'
       and coalesce(j.completed_at, j.updated_at) >= $1::timestamptz - interval '14 days'
       and coalesce(j.completed_at, j.updated_at) <= $1::timestamptz - interval '3 days'
       and not exists (
         select 1 from job_party_reviews pr where pr.job_id = j.id and pr.reviewer_role = 'tradie'
       )`,
    [now.toISOString()],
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
    if (!(await reserveReminderWithinCap(row.job_id, row.user_id, day))) {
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
    await finishReminder({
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
