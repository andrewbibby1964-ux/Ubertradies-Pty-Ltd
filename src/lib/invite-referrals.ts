import { randomBytes } from "node:crypto";
import { isValidAbn } from "./legal-identity";
import { sql, sqlOne, withTransaction } from "./db";
import { SITE_URL } from "./seo";

export const TRADIE_REFERRAL_BONUS_CREDITS = 10;
export const TRADIE_REFERRAL_AWARD_CAP = 10;
export const TRADIE_REFERRAL_CREDIT_CAP = 100;
export const REFERRAL_ACTIVE_TRIGGER =
  "Bonus credits are awarded only after the referred tradie has a valid ABN, an active live listing, and either a paid credit purchase or a completed live job with a different customer. Self-referrals that share a user, email, phone, ABN, signup IP, or device do not earn credits.";

const PUBLIC_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "yahoo.com",
  "icloud.com",
  "me.com",
  "proton.me",
  "protonmail.com",
]);

function emailDomain(email: string): string {
  return email.toLowerCase().split("@").pop() ?? "";
}

function sharesPrivateEmailDomain(left: string, right: string): boolean {
  const domain = emailDomain(left);
  return Boolean(domain) && domain === emailDomain(right) && !PUBLIC_EMAIL_DOMAINS.has(domain);
}

export type InviteKind = "tradie" | "customer" | "partner";

export function isInviteKind(value: unknown): value is InviteKind {
  return value === "tradie" || value === "customer" || value === "partner";
}

export function normalizeReferralCode(value: string | null | undefined): string {
  return (value ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function isReferralCode(value: string): boolean {
  return /^[A-Z0-9]{8,16}$/.test(value);
}

export function invitePath(code: string, kind: InviteKind = "tradie"): string {
  const params = new URLSearchParams({ ref: code });
  if (kind === "tradie") params.set("role", "provider");
  if (kind === "partner") params.set("partner", "1");
  return `/register?${params.toString()}`;
}

export function inviteUrl(code: string, kind: InviteKind = "tradie"): string {
  return `${SITE_URL}${invitePath(code, kind)}`;
}

function newReferralCode(): string {
  return randomBytes(6).toString("hex").toUpperCase();
}

async function uniqueReferralCode(): Promise<string> {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = newReferralCode();
    const existing = await sqlOne<{ id: string }>(`select id from users where referral_code = $1`, [code]);
    if (!existing) return code;
  }
  return `${newReferralCode()}${randomBytes(2).toString("hex").toUpperCase()}`.slice(0, 16);
}

export async function ensureReferralCode(userId: string): Promise<string | null> {
  const current = await sqlOne<{ referral_code: string | null }>(`select referral_code from users where id = $1`, [
    userId,
  ]);
  if (!current) return null;
  if (current.referral_code) return current.referral_code;
  const code = await uniqueReferralCode();
  const updated = await sqlOne<{ referral_code: string }>(
    `update users set referral_code = $2 where id = $1 and referral_code is null returning referral_code`,
    [userId, code],
  );
  return updated?.referral_code ?? code;
}

export async function findReferrerByCode(code: string): Promise<{
  id: string;
  email: string;
  role: string;
  phone: string | null;
  is_demo: boolean;
  signup_ip: string | null;
  signup_device: string | null;
} | null> {
  const normalized = normalizeReferralCode(code);
  if (!isReferralCode(normalized)) return null;
  return sqlOne(
    `select id, email, role, phone, is_demo, signup_ip, signup_device from users
     where referral_code = $1
       and is_demo = false
       and email not ilike '%@ubertradies.example'`,
    [normalized],
  );
}

export function inviteKindForUser(role: string, clientType?: string | null): InviteKind {
  if (role === "tradie") return "tradie";
  if (clientType === "business" || clientType === "institution" || clientType === "government") return "partner";
  return "customer";
}

export async function recordInviteVisit(code: string): Promise<void> {
  const referrer = await findReferrerByCode(code);
  if (!referrer) return;
  await sql(
    `insert into invite_events (referrer_user_id, referral_code, event_kind)
     values ($1, $2, 'visit')`,
    [referrer.id, normalizeReferralCode(code)],
  );
}

export async function attachReferralOnSignup(input: {
  referredUserId: string;
  referredEmail: string;
  referredPhone?: string | null;
  referredRole: string;
  referredIp?: string | null;
  referredDevice?: string | null;
  code: string | null | undefined;
}): Promise<void> {
  const referrer = input.code ? await findReferrerByCode(input.code) : null;
  if (!referrer) return;
  if (referrer.id === input.referredUserId) return;
  if (referrer.email.toLowerCase() === input.referredEmail.toLowerCase()) return;
  if (sharesPrivateEmailDomain(referrer.email, input.referredEmail)) return;
  if (referrer.phone && input.referredPhone && referrer.phone === input.referredPhone) return;
  if (referrer.signup_ip && input.referredIp && referrer.signup_ip === input.referredIp) return;
  if (referrer.signup_device && input.referredDevice && referrer.signup_device === input.referredDevice) return;
  if (input.referredRole === "tradie" && referrer.role !== "tradie") return;

  await sql(`update users set referred_by_user_id = $2, invite_kind = $3 where id = $1 and referred_by_user_id is null`, [
    input.referredUserId,
    referrer.id,
    inviteKindForUser(referrer.role),
  ]);
  await sql(
    `insert into invite_events (referrer_user_id, referral_code, event_kind, invited_user_id)
     values ($1, $2, 'signup', $3)`,
    [referrer.id, normalizeReferralCode(input.code), input.referredUserId],
  );
}

export async function referredTradieIsActive(referredUserId: string): Promise<boolean> {
  const row = await sqlOne<{ ok: boolean }>(
    `select exists (
       select 1
       from users u
       join tradie_profiles p on p.user_id = u.id
       where u.id = $1
         and u.role = 'tradie'
         and u.is_demo = false
         and u.email not ilike '%@ubertradies.example'
         and p.is_sample = false
         and p.listing_status = 'active'
         and exists (select 1 from tradie_trades t where t.tradie_id = p.id)
         and exists (select 1 from tradie_service_areas a where a.tradie_id = p.id)
         and p.abn is not null
         and (
           exists (
             select 1 from credit_purchases cp
             where cp.user_id = u.id and cp.status = 'paid'
           )
           or exists (
             select 1
             from quotes q
             join jobs j on j.id = q.job_id
             join users customer on customer.id = j.customer_id
             join users referrer on referrer.id = u.referred_by_user_id
             where q.tradie_id = p.id
               and q.is_sample = false
               and q.status = 'accepted'
               and j.is_sample = false
               and j.booked_quote_id = q.id
               and j.status = 'Completed'
               and customer.role = 'customer'
               and customer.is_demo = false
               and customer.email not ilike '%@ubertradies.example'
               and customer.id <> u.id
               and customer.id <> referrer.id
               and lower(customer.email) <> lower(u.email)
               and lower(customer.email) <> lower(referrer.email)
               and (customer.phone is null or u.phone is null or customer.phone <> u.phone)
               and (customer.phone is null or referrer.phone is null or customer.phone <> referrer.phone)
               and (customer.signup_ip is null or u.signup_ip is null or customer.signup_ip <> u.signup_ip)
               and (customer.signup_device is null or u.signup_device is null or customer.signup_device <> u.signup_device)
               and (j.completion_confirmed_at is not null or j.completion_auto_at is not null)
           )
         )
     ) as ok`,
    [referredUserId],
  );
  return Boolean(row?.ok);
}

export async function maybeAwardTradieReferral(referredUserId: string): Promise<boolean> {
  const referred = await sqlOne<{
    id: string;
    email: string;
    phone: string | null;
    role: string;
    referred_by_user_id: string | null;
    is_demo: boolean;
    signup_ip: string | null;
    signup_device: string | null;
    abn: string | null;
  }>(
    `select u.id, u.email, u.phone, u.role, u.referred_by_user_id, u.is_demo, u.signup_ip, u.signup_device, p.abn
     from users u
     left join tradie_profiles p on p.user_id = u.id
     where u.id = $1`,
    [referredUserId],
  );
  if (!referred || referred.role !== "tradie" || referred.is_demo || !referred.referred_by_user_id) return false;
  if (!isValidAbn(referred.abn)) return false;
  if (!(await referredTradieIsActive(referredUserId))) return false;

  const referrer = await sqlOne<{
    id: string;
    email: string;
    phone: string | null;
    role: string;
    is_demo: boolean;
    signup_ip: string | null;
    signup_device: string | null;
    abn: string | null;
  }>(
    `select u.id, u.email, u.phone, u.role, u.is_demo, u.signup_ip, u.signup_device, p.abn
     from users u
     left join tradie_profiles p on p.user_id = u.id
     where u.id = $1`,
    [referred.referred_by_user_id],
  );
  if (!referrer || referrer.role !== "tradie" || referrer.is_demo) return false;
  if (referrer.id === referred.id) return false;
  if (referrer.email.toLowerCase() === referred.email.toLowerCase()) return false;
  if (sharesPrivateEmailDomain(referrer.email, referred.email)) return false;
  if (referrer.phone && referred.phone && referrer.phone === referred.phone) return false;
  if (referrer.abn && referred.abn && referrer.abn.replace(/\D/g, "") === referred.abn.replace(/\D/g, "")) return false;
  if (referrer.signup_ip && referred.signup_ip && referrer.signup_ip === referred.signup_ip) return false;
  if (referrer.signup_device && referred.signup_device && referrer.signup_device === referred.signup_device) return false;

  return withTransaction(async (query) => {
    await query(`select id from users where id = $1 for update`, [referrer.id]);
    const existing = (
      await query<{ id: string }>(`select id from referral_awards where referred_user_id = $1`, [referred.id])
    )[0];
    if (existing) return false;
    const awarded = (
      await query<{ n: string }>(`select count(*)::text as n from referral_awards where referrer_user_id = $1`, [
        referrer.id,
      ])
    )[0];
    if (Number(awarded?.n ?? 0) >= TRADIE_REFERRAL_AWARD_CAP) return false;

    const inserted = (
      await query<{ id: string }>(
        `insert into referral_awards (referrer_user_id, referred_user_id, referral_code, credits_awarded, trigger_reason)
         values ($1, $2, coalesce((select referral_code from users where id = $1), ''), $3, $4)
         on conflict (referred_user_id) do nothing
         returning id`,
        [referrer.id, referred.id, TRADIE_REFERRAL_BONUS_CREDITS, "active_listing_and_accepted_quote"],
      )
    )[0];
    if (!inserted) return false;
    await query(
      `insert into credit_ledger (user_id, delta_credits, reason, reference_type, reference_id)
       values ($1, $2, 'tradie_referral_bonus', 'referral_award', $3)
       on conflict (user_id, reference_type, reference_id)
       where reference_type is not null and reference_id is not null
       do nothing`,
      [referrer.id, TRADIE_REFERRAL_BONUS_CREDITS, inserted.id],
    );
    return true;
  });
}

export async function referralDashboard(userId: string): Promise<{
  referralCode: string | null;
  inviteUrl: string | null;
  inviteKind: InviteKind;
  referralCount: number;
  bonusCredits: number;
  remainingAwards: number;
  visits: number;
  signups: number;
  promisesReward: boolean;
}> {
  const user = await sqlOne<{ role: string; client_type: string | null }>(
    `select role, client_type from users where id = $1`,
    [userId],
  );
  const inviteKind = inviteKindForUser(user?.role ?? "customer", user?.client_type);
  const referralCode = await ensureReferralCode(userId);
  const awards = await sqlOne<{ n: string; credits: string }>(
    `select count(*)::text as n, coalesce(sum(credits_awarded), 0)::text as credits
     from referral_awards where referrer_user_id = $1`,
    [userId],
  );
  const events = await sqlOne<{ visits: string; signups: string }>(
    `select
       count(*) filter (where event_kind = 'visit')::text as visits,
       count(*) filter (where event_kind = 'signup')::text as signups
     from invite_events where referrer_user_id = $1`,
    [userId],
  );
  const referralCount = Number(awards?.n ?? 0);
  return {
    referralCode,
    inviteUrl: referralCode ? inviteUrl(referralCode, inviteKind) : null,
    inviteKind,
    referralCount,
    bonusCredits: Number(awards?.credits ?? 0),
    remainingAwards: inviteKind === "tradie" ? Math.max(0, TRADIE_REFERRAL_AWARD_CAP - referralCount) : 0,
    visits: Number(events?.visits ?? 0),
    signups: Number(events?.signups ?? 0),
    promisesReward: inviteKind === "tradie",
  };
}
