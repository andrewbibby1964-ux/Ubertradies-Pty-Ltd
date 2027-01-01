import { sql, withTransaction } from "./db";
import { sendEmail } from "./notify";

export const EXPIRY_REMINDER_DAYS = [30, 7] as const;
const REMINDER_CAP_LOCK = 7272792;
const EMAIL_PER_DAY = 200;

type ExpiryRow = {
  tradie_id: string;
  user_id: string;
  email: string;
  business_name: string;
  document_kind: string;
  expiry_date: string;
  days_left: string;
};

export function reminderDayDue(daysLeft: number): (typeof EXPIRY_REMINDER_DAYS)[number] | null {
  if (daysLeft <= 7 && daysLeft >= 0) return 7;
  if (daysLeft <= 30 && daysLeft > 7) return 30;
  return null;
}

async function reserveReminder(
  tradieId: string,
  kind: string,
  expiry: string,
  day: number,
): Promise<"reserved" | "taken" | "full"> {
  return withTransaction(async (query) => {
    await query(`select pg_advisory_xact_lock($1)`, [REMINDER_CAP_LOCK]);
    // A reservation interrupted over an hour ago is free to be taken again, so it does not use up the day's limit.
    const counts = await query<{ n: string }>(
      `select count(*)::text as n from credential_expiry_reminders
       where created_at >= date_trunc('day', now())
         and (status = 'sent' or (status = 'reserved' and created_at >= now() - interval '1 hour'))`,
    );
    if (Number(counts[0]?.n ?? 0) >= EMAIL_PER_DAY) return "full";
    const inserted = await query<{ id: string }>(
      `insert into credential_expiry_reminders (tradie_id, document_kind, expiry_date, reminder_day, status)
       values ($1, $2, $3::date, $4, 'reserved')
       on conflict (tradie_id, document_kind, expiry_date, reminder_day) do update
         set status = 'reserved', detail = '', created_at = now()
         where credential_expiry_reminders.status = 'failed'
            or (credential_expiry_reminders.status = 'reserved'
                and credential_expiry_reminders.created_at < now() - interval '1 hour')
       returning id`,
      [tradieId, kind, expiry, day],
    );
    return inserted.length > 0 ? "reserved" : "taken";
  });
}

export async function dispatchCredentialExpiryReminders(): Promise<{ sent: number; skipped: number }> {
  const rows = await sql<ExpiryRow>(
    `select p.id as tradie_id, u.id as user_id, u.email, p.business_name, docs.document_kind,
            docs.expiry_date::text as expiry_date,
            (docs.expiry_date - current_date)::text as days_left
     from tradie_profiles p
     join users u on u.id = p.user_id
     join lateral (
       select 'insurance'::text as document_kind, p.public_liability_expiry as expiry_date
       union all
       select 'licence', p.licence_expiry
       union all
       select 'qualification', p.qualification_expiry
       union all
       select d.kind, d.expiry_date from tradie_documents d where d.tradie_id = p.id and d.expiry_date is not null
     ) docs on docs.expiry_date is not null
     where p.is_sample = false
       and u.is_demo = false
       and u.email not ilike '%@ubertradies.example'
       and docs.expiry_date >= current_date
       and docs.expiry_date <= current_date + 30
       and not exists (
         select 1 from credential_expiry_reminders r
         where r.tradie_id = p.id
           and r.document_kind = docs.document_kind
           and r.expiry_date = docs.expiry_date
           and r.reminder_day = case when docs.expiry_date - current_date <= 7 then 7 else 30 end
           and (r.status = 'sent' or (r.status = 'reserved' and r.created_at >= now() - interval '1 hour'))
       )
     -- Reminders that failed before wait behind the rest, so dead addresses cannot use up every run.
     order by exists (
         select 1 from credential_expiry_reminders r
         where r.tradie_id = p.id
           and r.document_kind = docs.document_kind
           and r.expiry_date = docs.expiry_date
           and r.status = 'failed'
       ), docs.expiry_date, p.id`,
  );

  let sent = 0;
  let skipped = 0;
  let attempts = 0;
  for (const row of rows) {
    // Failed emails do not count towards the daily limit, so an outage has to stop the run here. They are retried later.
    if (attempts >= EMAIL_PER_DAY) break;
    const daysLeft = Number(row.days_left);
    const day = reminderDayDue(daysLeft);
    if (!day) {
      skipped += 1;
      continue;
    }
    const reserved = await reserveReminder(row.tradie_id, row.document_kind, row.expiry_date, day);
    if (reserved === "full") break;
    if (reserved === "taken") {
      skipped += 1;
      continue;
    }
    attempts += 1;
    const result = await sendEmail(
      row.email,
      `Uber Tradies: ${row.document_kind} evidence expires on ${row.expiry_date}`,
      `Hello,\n\nThe ${row.document_kind} details or evidence on the ${row.business_name} listing expire on ${row.expiry_date}. Upload a current document from your dashboard before that date. An operator still needs to review any new evidence. This reminder is not a government verification.\n\nhttps://ubertradies.site/tradie/profile\n`,
    );
    await sql(
      `update credential_expiry_reminders
       set status = $5, detail = $6
       where tradie_id = $1 and document_kind = $2 and expiry_date = $3::date and reminder_day = $4`,
      [
        row.tradie_id,
        row.document_kind,
        row.expiry_date,
        day,
        result.status === "sent" ? "sent" : "failed",
        result.detail,
      ],
    );
    if (result.status === "sent") sent += 1;
    else skipped += 1;
  }
  return { sent, skipped };
}
