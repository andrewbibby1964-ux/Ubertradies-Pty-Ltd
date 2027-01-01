import { createHash, randomBytes } from "node:crypto";
import { createSession, findUserByEmail, hashPassword, publicUser, resolveSessionViewer } from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import { countryForRegion, currencyForRegion, isActiveRegion, isTradeSlug, isValidJobLocation, timezoneForRegion } from "@/lib/constants";
import { normalizeCountry } from "@/lib/geo";
import { handleApiError, rateLimit, readJson } from "@/lib/api";
import { requirePrivacyConsent } from "@/lib/privacy-consent";
import { persistLeadDeliveryPreference, validateLeadDeliveryChoice } from "@/lib/lead-delivery";
import { attachReferralOnSignup } from "@/lib/invite-referrals";
import { issueEmailVerification } from "@/lib/email-verify";
import { maybeMarkFoundingTradie } from "@/lib/founding-tradies";
import { isValidAbn, looksLikeAbn } from "@/lib/legal-identity";
import { newPasswordProblem } from "@/lib/password";
import { isValidMobilePhone } from "@/lib/phone";
import { cleanBusinessName, cleanEmail, cleanMultiline, cleanText, jsonError, jsonOk } from "@/lib/validate";
import type { User } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`register:${ip}`, 12))) return jsonError("Too many attempts. Try again later.", 429);

    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");
    const consent = requirePrivacyConsent(body);
    if (!consent.ok) return jsonError(consent.error, 400, { code: consent.code });

    const name = cleanText(body.name, 80);
    const email = cleanEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";
    const role = body.role === "tradie" ? "tradie" : body.role === "customer" ? "customer" : "";
    const phone = cleanText(body.phone, 30) || null;
    const suburb = cleanText(body.suburb, 80) || null;
    const regionRaw = cleanText(body.region, 80);
    const country =
      normalizeCountry(typeof body.country === "string" ? body.country : "") || countryForRegion(regionRaw) || null;
    const region = regionRaw && isValidJobLocation(regionRaw, country) ? regionRaw : null;
    const timezone = cleanText(body.timezone, 80) || (region ? timezoneForRegion(region, country) : null);
    const locale = cleanText(body.locale, 20) || null;
    const clientType = cleanText(body.clientType, 40) || null;
    const delivery = validateLeadDeliveryChoice({
      channel: body.leadDeliveryChannel ?? "email",
      email,
      phone,
    });
    if (!delivery.ok) return jsonError(delivery.error);
    if ((delivery.channel === "sms" || delivery.channel === "both") && phone && !isValidMobilePhone(phone)) {
      return jsonError("Enter a valid mobile phone number, such as 04xx xxx xxx or +61 4xx xxx xxx.");
    }

    if (!name || !email || !phone || password.length < 8 || !role) {
      return jsonError("Name, email, phone number, a password of at least 8 characters, and a role are required.");
    }
    const passwordProblem = newPasswordProblem(password);
    if (passwordProblem) return jsonError(passwordProblem);
    if (email.endsWith("@ubertradies.example")) {
      return jsonError("That email domain is reserved for sample accounts.");
    }
    const businessName = cleanBusinessName(body.businessName, 80);
    const trade = typeof body.trade === "string" && isTradeSlug(body.trade) ? body.trade : "";
    const bio = cleanMultiline(body.bio, 600);
    const abn = cleanText(body.abn, 40) || null;
    if (role === "tradie") {
      if (!businessName || !trade || !region || bio.length < 20) {
        return jsonError("Business name, trade, location, and a short description of at least 20 characters are required to start.");
      }
      if (!abn) return jsonError("Enter an ABN or business registration number.");
      if (looksLikeAbn(abn) && !isValidAbn(abn)) {
        return jsonError("Enter a valid ABN, or the local business registration number.");
      }
    }
    if (await findUserByEmail(email)) return jsonError("An account with that email already exists.", 409);

    const viewer = await resolveSessionViewer(request);
    const passwordHash = await hashPassword(password);
    const cookieDevice = request.headers
      .get("cookie")
      ?.split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith("ut_did="))
      ?.slice("ut_did=".length);
    const deviceId = cookieDevice && /^[a-f0-9]{32}$/.test(cookieDevice) ? cookieDevice : randomBytes(16).toString("hex");
    const device = createHash("sha256").update(deviceId).digest("hex");
    const user = await withTransaction(async (query) => {
      const users = await query<User>(
        `insert into users (email, password_hash, name, role, phone, suburb, region, country, timezone, locale, client_type, identity_sub, privacy_accepted_at, lead_delivery_channel, signup_ip, signup_device)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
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
          viewer?.sub ?? null,
          consent.privacyAcceptedAt,
          delivery.channel,
          ip,
          device,
        ],
      );
      const created = users[0];
      if (!created || role !== "tradie") return created;
      const profiles = await query<{ id: string }>(
        `insert into tradie_profiles (user_id, business_name, bio, abn, country, rate_currency, listing_status, setup_pending)
         values ($1, $2, $3, $4, $5, $6, 'hidden', true)
         returning id`,
        [created.id, businessName, bio, abn, country, currencyForRegion(region, country)],
      );
      await query(`insert into tradie_trades (tradie_id, trade_slug) values ($1, $2)`, [profiles[0].id, trade]);
      if (region && isActiveRegion(region)) {
        await query(`insert into tradie_service_areas (tradie_id, region, suburb, country) values ($1, $2, $3, $4)`, [
          profiles[0].id,
          region,
          suburb,
          country,
        ]);
      }
      return created;
    });
    if (!user) return jsonError("Could not create account", 500);
    await issueEmailVerification(user.id, user.email);
    await persistLeadDeliveryPreference({ userId: user.id, channel: delivery.channel });
    await maybeMarkFoundingTradie(user.id).catch(() => false);
    await attachReferralOnSignup({
      referredUserId: user.id,
      referredEmail: user.email,
      referredPhone: user.phone,
      referredRole: user.role,
      referredIp: ip,
      referredDevice: device,
      code: typeof body.referralCode === "string" ? body.referralCode : typeof body.ref === "string" ? body.ref : null,
    }).catch(() => undefined);
    await createSession(user.id, request);
    const response = jsonOk({ user: publicUser(user), privacyAcceptedAt: consent.privacyAcceptedAt }, 201);
    response.headers.append(
      "set-cookie",
      `ut_did=${deviceId}; Path=/; Max-Age=31536000; SameSite=Lax; Secure; HttpOnly`,
    );
    return response;
  } catch (error) {
    // Two submissions at once can both pass the check above. The database then refuses the second.
    const violation = error as { code?: string; constraint?: string } | null;
    if (violation?.code === "23505" && violation.constraint === "users_email_key") {
      return jsonError("An account with that email already exists.", 409);
    }
    return handleApiError(error);
  }
}
