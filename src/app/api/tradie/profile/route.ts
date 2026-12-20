import { withRole, readJson } from "@/lib/api";
import { hasSingleCurrency, isActiveRegion, isTradeSlug } from "@/lib/constants";
import { withTransaction } from "@/lib/db";
import { getTradieByUserId } from "@/lib/queries";
import { cleanMultiline, cleanText, jsonError, jsonOk, optionalNumber } from "@/lib/validate";

export async function GET() {
  return withRole(["tradie"], async (user) => {
    const profile = await getTradieByUserId(user.id);
    return jsonOk({ profile });
  });
}

export async function PUT(request: Request) {
  return withRole(["tradie"], async (user) => {
    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");

    const businessName = cleanText(body.businessName, 120);
    const bio = cleanMultiline(body.bio, 2000);
    const trades = Array.isArray(body.trades)
      ? [...new Set(body.trades.filter((t): t is string => typeof t === "string" && isTradeSlug(t)))]
      : [];
    const regions = Array.isArray(body.regions)
      ? [...new Set(body.regions.filter((r): r is string => typeof r === "string" && isActiveRegion(r)))]
      : [];
    const availability =
      body.availability === "limited" || body.availability === "booked" ? body.availability : "available";
    const hourlyMin = optionalNumber(body.hourlyRateMin);
    const hourlyMax = optionalNumber(body.hourlyRateMax);
    const callout = optionalNumber(body.calloutFee);
    const abn = cleanText(body.abn, 40) || null;
    const licenceNumber = cleanText(body.licenceNumber, 60) || null;
    const licenceType = cleanText(body.licenceType, 80) || null;
    const insuranceProvider = cleanText(body.insuranceProvider, 80) || null;
    const insurancePolicy = cleanText(body.insurancePolicy, 80) || null;
    const insuranceExpiry = typeof body.insuranceExpiry === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.insuranceExpiry)
      ? body.insuranceExpiry
      : null;
    const submitDocuments = body.submitDocuments === true;

    if (!businessName || trades.length === 0 || regions.length === 0) {
      return jsonError(
        "Business name, at least one trade or training category, and at least one service region are required.",
      );
    }
    if (!hasSingleCurrency(regions)) {
      return jsonError("Service regions on one profile must use the same currency. Save a separate rate for each currency.");
    }

    const existing = await getTradieByUserId(user.id);
    let nextStatus = existing?.verification_status ?? "Unverified";
    if (submitDocuments && (abn || licenceNumber || insurancePolicy)) {
      if (nextStatus === "Unverified") nextStatus = "Documents Submitted";
    }

    const profile = await withTransaction(async (query) => {
      const rows = existing
        ? await query<{ id: string }>(
            `update tradie_profiles set
               business_name = $2, bio = $3, hourly_rate_min = $4, hourly_rate_max = $5, callout_fee = $6,
               abn = $7, licence_number = $8, licence_type = $9, insurance_provider = $10, insurance_policy = $11,
               insurance_expiry = $12, availability = $13, verification_status = $14, updated_at = now()
             where user_id = $1
             returning id`,
            [
              user.id,
              businessName,
              bio,
              hourlyMin,
              hourlyMax,
              callout,
              abn,
              licenceNumber,
              licenceType,
              insuranceProvider,
              insurancePolicy,
              insuranceExpiry,
              availability,
              nextStatus,
            ],
          )
        : await query<{ id: string }>(
            `insert into tradie_profiles (
               user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number,
               licence_type, insurance_provider, insurance_policy, insurance_expiry, availability, verification_status
             ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
             returning id`,
            [
              user.id,
              businessName,
              bio,
              hourlyMin,
              hourlyMax,
              callout,
              abn,
              licenceNumber,
              licenceType,
              insuranceProvider,
              insurancePolicy,
              insuranceExpiry,
              availability,
              nextStatus,
            ],
          );
      const tradieId = rows[0]?.id;
      if (!tradieId) throw new Error("Profile save failed");
      await query("delete from tradie_trades where tradie_id = $1", [tradieId]);
      for (const trade of trades) {
        await query("insert into tradie_trades (tradie_id, trade_slug) values ($1, $2)", [tradieId, trade]);
      }
      await query("delete from tradie_service_areas where tradie_id = $1", [tradieId]);
      for (const region of regions) {
        await query("insert into tradie_service_areas (tradie_id, region) values ($1, $2)", [tradieId, region]);
      }
      return tradieId;
    });

    return jsonOk({ profile: await getTradieByUserId(user.id), id: profile });
  });
}
