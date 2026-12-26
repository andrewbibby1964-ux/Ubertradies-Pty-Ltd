import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { countryForRegion, isTradeSlug, isValidJobLocation, timezoneForRegion } from "./constants";
import { sqlOne, withTransaction } from "./db";
import {
  FOUNDING_MEMBER_LIMIT,
  REFERRAL_AWARD_CAP,
  REFERRAL_BONUS_CREDITS,
  isReferralCode,
  normalizeReferralCode,
  resolveRegionParam,
} from "./founding";
import { normalizeCountry } from "./geo";
import { persistLeadDeliveryPreference, validateLeadDeliveryChoice } from "./lead-delivery";
import { isValidAbn, looksLikeAbn } from "./legal-identity";
import { isValidMobilePhone } from "./phone";
import { requirePrivacyConsent } from "./privacy-consent";
import { resolveTradeSelection } from "./specialties";
import type { User } from "./types";
import { cleanEmail, cleanText } from "./validate";

export type RegisterInput = Record<string, unknown>;

export type RegisterResult =
  | {
      ok: true;
      user: User;
      privacyAcceptedAt: string;
      profileId: string | null;
      referralCode: string | null;
      foundingMember: boolean;
      referralAwarded: boolean;
    }
  | { ok: false; error: string; status: number; code?: string };

function newReferralCode(): string {
  return randomBytes(6).toString("hex").toUpperCase();
}

async function uniqueReferralCode(): Promise<string> {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = newReferralCode();
    const existing = await sqlOne<{ id: string }>(`select id from users where referral_code = $1`, [code]);
    if (!existing) return code;
  }
  return `${newReferralCode()}${randomBytes(2).toString("hex").toUpperCase()}`;
}

export async function ensureReferralCode(userId: string): Promise<string | null> {
  const current = await sqlOne<{ referral_code: string | null; role: string }>(
    `select referral_code, role from users where id = $1`,
    [userId],
  );
  if (!current) return null;
  if (current.referral_code) return current.referral_code;
  if (current.role !== "tradie") return null;
  const code = await uniqueReferralCode();
  const updated = await sqlOne<{ referral_code: string }>(
    `update users set referral_code = $2 where id = $1 and referral_code is null returning referral_code`,
    [userId, code],
  );
  return updated?.referral_code ?? code;
}

export async function findReferrerByCode(code: string): Promise<{ id: string; email: string; role: string } | null> {
  const normalized = normalizeReferralCode(code);
  if (!isReferralCode(normalized)) return null;
  return sqlOne<{ id: string; email: string; role: string }>(
    `select id, email, role from users
     where referral_code = $1
       and role = 'tradie'
       and is_demo = false
       and email not ilike '%@ubertradies.example'`,
    [normalized],
  );
}

export async function referralStats(userId: string): Promise<{
  referralCode: string | null;
  referralCount: number;
  bonusCredits: number;
  remainingAwards: number;
}> {
  const referralCode = await ensureReferralCode(userId);
  const row = await sqlOne<{ n: string; credits: string }>(
    `select count(*)::text as n, coalesce(sum(credits_awarded), 0)::text as credits
     from referral_awards
     where referrer_user_id = $1`,
    [userId],
  );
  const referralCount = Number(row?.n ?? 0);
  const bonusCredits = Number(row?.credits ?? 0);
  return {
    referralCode,
    referralCount,
    bonusCredits,
    remainingAwards: Math.max(0, REFERRAL_AWARD_CAP - referralCount),
  };
}

async function awardReferral(input: {
  referrerId: string;
  referredId: string;
  referredEmail: string;
  referralCode: string;
}): Promise<boolean> {
  if (input.referrerId === input.referredId) return false;
  return withTransaction(async (query) => {
    const referrer = (
      await query<{ id: string; email: string }>(`select id, email from users where id = $1 for update`, [input.referrerId])
    )[0];
    const referred = (
      await query<{ id: string; email: string }>(`select id, email from users where id = $1 for update`, [input.referredId])
    )[0];
    if (!referrer || !referred) return false;
    if (referrer.email.toLowerCase() === referred.email.toLowerCase()) return false;
    if (referrer.email.toLowerCase() === input.referredEmail.toLowerCase()) return false;

    const existing = (
      await query<{ id: string }>(`select id from referral_awards where referred_user_id = $1`, [input.referredId])
    )[0];
    if (existing) return false;

    const awarded = (
      await query<{ n: string }>(`select count(*)::text as n from referral_awards where referrer_user_id = $1`, [
        input.referrerId,
      ])
    )[0];
    if (Number(awarded?.n ?? 0) >= REFERRAL_AWARD_CAP) return false;

    const inserted = (
      await query<{ id: string }>(
        `insert into referral_awards (referrer_user_id, referred_user_id, referral_code, credits_awarded)
         values ($1, $2, $3, $4)
         on conflict (referred_user_id) do nothing
         returning id`,
        [input.referrerId, input.referredId, input.referralCode, REFERRAL_BONUS_CREDITS],
      )
    )[0];
    if (!inserted) return false;

    await query(`update users set referred_by_user_id = $2 where id = $1`, [input.referredId, input.referrerId]);
    await query(
      `insert into credit_ledger (user_id, delta_credits, reason, reference_type, reference_id)
       values ($1, $2, 'founding_referral_bonus', 'referral_award', $3)
       on conflict (user_id, reference_type, reference_id)
       where reference_type is not null and reference_id is not null
       do nothing`,
      [input.referrerId, REFERRAL_BONUS_CREDITS, inserted.id],
    );
    return true;
  });
}

async function createFoundingProfile(input: {
  userId: string;
  businessName: string;
  trade: string;
  region: string;
  suburb: string | null;
  country: string | null;
  abn: string | null;
  licenceNumber: string | null;
}): Promise<{ id: string; foundingMember: boolean }> {
  return withTransaction(async (query) => {
    await query(`select pg_advisory_xact_lock(7272747)`);
    const liveCount = (
      await query<{ n: string }>(
        `select count(*)::text as n
         from tradie_profiles p
         join users u on u.id = p.user_id
         where p.is_sample = false
           and u.is_demo = false
           and u.email not ilike '%@ubertradies.example'`,
      )
    )[0];
    const foundingRank = Number(liveCount?.n ?? 0) + 1;
    const foundingMember = foundingRank <= FOUNDING_MEMBER_LIMIT;
    const profile = (
      await query<{ id: string }>(
        `insert into tradie_profiles (
           user_id, business_name, bio, abn, licence_number, country, founding_member, founding_rank
         ) values ($1, $2, '', $3, $4, $5, $6, $7)
         returning id`,
        [
          input.userId,
          input.businessName,
          input.abn,
          input.licenceNumber,
          input.country,
          foundingMember,
          foundingMember ? foundingRank : null,
        ],
      )
    )[0];
    if (!profile) throw new Error("Could not create provider profile");
    await query(`insert into tradie_trades (tradie_id, trade_slug) values ($1, $2) on conflict do nothing`, [
      profile.id,
      input.trade,
    ]);
    await query(`insert into tradie_service_areas (tradie_id, region, suburb, country) values ($1, $2, $3, $4)`, [
      profile.id,
      input.region,
      input.suburb,
      input.country,
    ]);
    return { id: profile.id, foundingMember };
  });
}

export async function registerMarketplaceAccount(body: RegisterInput): Promise<RegisterResult> {
  const consent = requirePrivacyConsent(body);
  if (!consent.ok) return { ok: false, error: consent.error, status: 400, code: consent.code };

  const name = cleanText(body.name, 80);
  const email = cleanEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  const role = body.role === "tradie" ? "tradie" : body.role === "customer" ? "customer" : "";
  const phone = cleanText(body.phone, 30) || null;
  const suburb = cleanText(body.suburb, 80) || cleanText(body.postcode, 80) || null;
  const regionRaw = resolveRegionParam(cleanText(body.region, 80));
  const country =
    normalizeCountry(typeof body.country === "string" ? body.country : "") || countryForRegion(regionRaw) || null;
  const region = regionRaw && isValidJobLocation(regionRaw, country) ? regionRaw : null;
  const timezone = cleanText(body.timezone, 80) || (region ? timezoneForRegion(region, country) : null);
  const locale = cleanText(body.locale, 20) || null;
  const clientType = cleanText(body.clientType, 40) || (role === "tradie" ? "provider" : null);
  const delivery = validateLeadDeliveryChoice({
    channel: body.leadDeliveryChannel ?? "email",
    email,
    phone,
  });
  if (!delivery.ok) return { ok: false, error: delivery.error, status: 400 };
  if ((delivery.channel === "sms" || delivery.channel === "both") && phone && !isValidMobilePhone(phone)) {
    return {
      ok: false,
      error: "Enter a valid mobile phone number, such as 04xx xxx xxx or +61 4xx xxx xxx.",
      status: 400,
    };
  }

  if (!name || !email || !phone || password.length < 8 || !role) {
    return {
      ok: false,
      error: "Name, email, phone number, a password of at least 8 characters, and a role are required.",
      status: 400,
    };
  }
  if (email.endsWith("@ubertradies.example")) {
    return { ok: false, error: "That email domain is reserved for sample accounts.", status: 400 };
  }

  const existing = await sqlOne<{ id: string }>(`select id from users where email = $1`, [email]);
  if (existing) return { ok: false, error: "An account with that email already exists.", status: 409 };

  const explicitTrade = resolveTradeSelection({
    trade: typeof body.trade === "string" ? body.trade : "",
  });
  const specialtySelection = resolveTradeSelection({
    specialty: typeof body.specialty === "string" ? body.specialty : "",
  });
  const trade = explicitTrade.trade || specialtySelection.trade;
  if (role === "tradie") {
    if (!trade || !isTradeSlug(trade)) {
      return { ok: false, error: "Choose a primary trade or category to finish the 60-second sign-up.", status: 400 };
    }
    if (!region) {
      return { ok: false, error: "Choose a suburb, postcode, or service region to finish sign-up.", status: 400 };
    }
  }

  const abn = cleanText(body.abn, 40) || null;
  if (abn && looksLikeAbn(abn) && !isValidAbn(abn)) {
    return { ok: false, error: "Enter a valid ABN, or leave ABN blank and add it later.", status: 400 };
  }
  const licenceNumber = cleanText(body.licenceNumber, 60) || null;
  const referralCodeInput = normalizeReferralCode(body.referralCode ?? body.ref);
  const referrer = referralCodeInput ? await findReferrerByCode(referralCodeInput) : null;
  if (referrer && referrer.email.toLowerCase() === email) {
    return { ok: false, error: "A referral code cannot be used on the same account.", status: 400 };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const referralCode = role === "tradie" ? await uniqueReferralCode() : null;
  const user = await sqlOne<User>(
    `insert into users (
       email, password_hash, name, role, phone, suburb, region, country, timezone, locale, client_type,
       identity_sub, privacy_accepted_at, lead_delivery_channel, referral_code
     ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
     returning id, email, name, role, phone, suburb, region, country, timezone, locale, client_type, is_demo, lead_delivery_channel`,
    [
      email,
      passwordHash,
      name,
      role,
      phone,
      suburb,
      region,
      country,
      timezone,
      locale,
      clientType,
      typeof body.identitySub === "string" ? body.identitySub : null,
      consent.privacyAcceptedAt,
      delivery.channel,
      referralCode,
    ],
  );
  if (!user) return { ok: false, error: "Could not create account", status: 500 };
  await persistLeadDeliveryPreference({ userId: user.id, channel: delivery.channel });

  let profileId: string | null = null;
  let foundingMember = false;
  if (role === "tradie" && trade && region) {
    const profile = await createFoundingProfile({
      userId: user.id,
      businessName: name,
      trade,
      region,
      suburb,
      country,
      abn,
      licenceNumber,
    });
    profileId = profile.id;
    foundingMember = profile.foundingMember;
    await persistLeadDeliveryPreference({ userId: user.id, tradieId: profile.id, channel: delivery.channel });
  }

  let referralAwarded = false;
  if (role === "tradie" && referrer && referrer.id !== user.id) {
    referralAwarded = await awardReferral({
      referrerId: referrer.id,
      referredId: user.id,
      referredEmail: email,
      referralCode: referralCodeInput,
    });
  }

  return {
    ok: true,
    user,
    privacyAcceptedAt: consent.privacyAcceptedAt,
    profileId,
    referralCode,
    foundingMember,
    referralAwarded,
  };
}

export async function applyReferralForExistingUser(userId: string, email: string, referralCode: string): Promise<boolean> {
  const referrer = await findReferrerByCode(referralCode);
  if (!referrer) return false;
  return awardReferral({
    referrerId: referrer.id,
    referredId: userId,
    referredEmail: email,
    referralCode: normalizeReferralCode(referralCode),
  });
}
