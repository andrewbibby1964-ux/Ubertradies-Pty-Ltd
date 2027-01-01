import { rateLimit } from "./api";
import { reminderDayDue } from "./blind-reviews";
import { sql, sqlOne } from "./db";
import { sendEmail } from "./notify";
import { publishAllDueReviews } from "./review-publish";

const REVIEW_REMINDER_BATCH_LIMIT = 40;

type PendingReview = {
  job_id: string;
  title: string;
  completed_at: string;
  customer_id: string;
  customer_email: string;
  customer_demo: boolean;
  tradie_user_id: string;
  tradie_email: string;
  tradie_demo: boolean;
  customer_reviewed: boolean;
  tradie_reviewed: boolean;
};

export async function sendPendingReviewReminders(now = new Date()): Promise<{ sent: number; published: number }> {
  const published = await publishAllDueReviews();
  const rows = await sql<PendingReview>(
    `select j.id as job_id, j.title, j.completed_at::text as completed_at,
            cu.id as customer_id, cu.email as customer_email, cu.is_demo as customer_demo,
            tu.id as tradie_user_id, tu.email as tradie_email, tu.is_demo as tradie_demo,
            exists(select 1 from reviews r where r.job_id = j.id and r.reviewer_role = 'customer') as customer_reviewed,
            exists(select 1 from reviews r where r.job_id = j.id and r.reviewer_role = 'tradie') as tradie_reviewed
     from jobs j
     join users cu on cu.id = j.customer_id
     join quotes q on q.id = j.booked_quote_id
     join tradie_profiles p on p.id = q.tradie_id
     join users tu on tu.id = p.user_id
     where j.status = 'Completed'
       and j.is_sample = false
       and j.completed_at is not null
       and j.completed_at <= now() - interval '3 days'
       and j.completed_at > now() - interval '14 days'`,
  );

  let sent = 0;
  for (const row of rows) {
    if (sent >= REVIEW_REMINDER_BATCH_LIMIT) break;
    const day = reminderDayDue(row.completed_at, now);
    if (!day) continue;
    if (!row.customer_reviewed && !row.customer_demo) {
      sent += await sendReminder(row.job_id, row.customer_id, row.customer_email, row.title, day);
    }
    if (sent >= REVIEW_REMINDER_BATCH_LIMIT) break;
    if (!row.tradie_reviewed && !row.tradie_demo) {
      sent += await sendReminder(row.job_id, row.tradie_user_id, row.tradie_email, row.title, day);
    }
  }
  return { sent, published };
}

async function sendReminder(
  jobId: string,
  userId: string,
  email: string,
  title: string,
  day: 3 | 10,
): Promise<number> {
  const existing = await sqlOne<{ job_id: string }>(
    `select job_id from review_reminders where job_id = $1 and user_id = $2 and reminder_day = $3`,
    [jobId, userId, day],
  );
  if (existing) return 0;
  if (!(await rateLimit(`review-reminder:${userId}`, 2, 24 * 60 * 60 * 1000))) return 0;
  const result = await sendEmail(
    email,
    "Reminder: leave your Uber Tradies review",
    `Your completed job "${title}" is still waiting for a review. Reviews stay hidden until both sides submit, or until 14 days after completion.\n\nOpen the job to leave your review: https://ubertradies.site/jobs/${jobId}`,
  );
  if (result.status !== "sent" && result.status !== "queued_provider_not_configured") return 0;
  await sql(
    `insert into review_reminders (job_id, user_id, reminder_day)
     values ($1, $2, $3)
     on conflict do nothing`,
    [jobId, userId, day],
  );
  return result.status === "sent" ? 1 : 0;
}
