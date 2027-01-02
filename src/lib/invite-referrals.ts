import { randomBytes } from "node:crypto";
import { abnDigits, isValidAbn } from "./legal-identity";
import { sql, sqlOne, withTransaction } from "./db";
import { SITE_URL } from "./seo";

export const TRADIE_REFERRAL_BONUS_CREDITS = 10;
export const TRADIE_REFERRAL_AWARD_CAP = 10;
export const TRADIE_REFERRAL_CREDIT_CAP = 100;
export const REFERRAL_ACTIVE_TRIGGER =
  "Bonus credits require verified emails and operator-reviewed businesses with a valid ABN for both tradies, an active live listing, and a confirmed paid credit purchase by the referred tradie. A completed live job alone does not qualify. Self-referrals that share a user, email, phone, ABN, signup IP, or device do not earn credits. Each referred business qualifies once, with a maximum of 10 rewards per referring business across accounts.";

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

export async function referredTradieIsActive(referredUserId: string, query: typeof sql = sql): Promise<boolean> {
  const [row] = await query<{ ok: boolean }>(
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
         and u.email_verified_at is not null
         and exists (
           select 1 from credit_purchases cp
           where cp.user_id = u.id and cp.status = 'paid'
             and cp.paid_at is not null and cp.amount_cents > 0 and cp.credits > 0
             and cp.stripe_session_id is not null and cp.stripe_payment_intent is not null
         )
     ) as ok`,
    [referredUserId],
  );
  return Boolean(row?.ok);
}

type ReferralBusiness = {
  id: string;
  email: string;
  email_verified_at: string | null;
  phone: string | null;
  role: string;
  referred_by_user_id: string | null;
  is_demo: boolean;
  signup_ip: string | null;
  signup_device: string | null;
  abn: string | null;
  referral_verified_abn: string | null;
  verification_status: string;
};

function reviewedBusiness(user: ReferralBusiness): boolean {
  return user.role === "tradie" && !user.is_demo && Boolean(user.email_verified_at) &&
    user.verification_status === "Compliance Checked" && isValidAbn(user.abn) &&
    user.referral_verified_abn === abnDigits(user.abn);
}

export async function maybeAwardTradieReferral(referredUserId: string): Promise<boolean> {
  return withTransaction(async (query) => {
    const [link] = await query<{ referred_by_user_id: string | null }>(
      `select referred_by_user_id from users where id = $1`, [referredUserId],
    );
    if (!link?.referred_by_user_id || link.referred_by_user_id === referredUserId) return false;

    // Lock both account and profile rows so identity edits cannot race eligibility.
    const businesses = await query<ReferralBusiness>(
      `select u.id, u.email, u.email_verified_at, u.phone, u.role, u.referred_by_user_id,
              u.is_demo, u.signup_ip, u.signup_device, p.abn, p.referral_verified_abn, p.verification_status
       from users u join tradie_profiles p on p.user_id = u.id
       where u.id = any($1::uuid[]) order by u.id for update of u, p`,
      [[referredUserId, link.referred_by_user_id]],
    );
    const referred = businesses.find((user) => user.id === referredUserId);
    const referrer = businesses.find((user) => user.id === link.referred_by_user_id);
    if (!referred || !referrer || referred.referred_by_user_id !== referrer.id) return false;
    if (!reviewedBusiness(referred) || !reviewedBusiness(referrer)) return false;
    if (referrer.email.toLowerCase() === referred.email.toLowerCase()) return false;
    if (sharesPrivateEmailDomain(referrer.email, referred.email)) return false;
    if (referrer.phone && referred.phone && referrer.phone === referred.phone) return false;
    const referrerAbn = abnDigits(referrer.abn);
    const referredAbn = abnDigits(referred.abn);
    if (referrerAbn === referredAbn) return false;
    if (referrer.signup_ip && referred.signup_ip && referrer.signup_ip === referred.signup_ip) return false;
    if (referrer.signup_device && referred.signup_device && referrer.signup_device === referred.signup_device) return false;
    if (!(await referredTradieIsActive(referredUserId, query))) return false;

    // Different accounts with the same reviewed ABN share the same lock and limits.
    for (const abn of [referrerAbn, referredAbn].sort()) {
      await query(`select pg_advisory_xact_lock(hashtextextended($1, 0))`, [`referral-business:${abn}`]);
    }
    const [existing] = await query<{ id: string }>(
      `select id from referral_awards where referred_user_id = $1 or referred_business_abn = $2`,
      [referred.id, referredAbn],
    );
    if (existing) return false;
    const [awarded] = await query<{ n: string }>(
      `select count(*)::text as n from referral_awards
       where referrer_user_id = $1 or referrer_business_abn = $2`, [referrer.id, referrerAbn],
    );
    if (Number(awarded?.n ?? 0) >= TRADIE_REFERRAL_AWARD_CAP) return false;

    const [inserted] = await query<{ id: string }>(
      `insert into referral_awards (referrer_user_id, referred_user_id, referral_code, credits_awarded,
                                   trigger_reason, referrer_business_abn, referred_business_abn)
       values ($1, $2, coalesce((select referral_code from users where id = $1), ''), $3, $4, $5, $6)
       on conflict (referred_user_id) do nothing returning id`,
      [referrer.id, referred.id, TRADIE_REFERRAL_BONUS_CREDITS, "reviewed_business_and_paid_purchase", referrerAbn, referredAbn],
    );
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
