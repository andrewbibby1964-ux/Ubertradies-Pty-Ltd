import { withRole, readJson } from "@/lib/api";
import { isActiveRegion, isTradeSlug, serviceAreaCountry } from "@/lib/constants";
import { clearStaleChecks, lockCheckedDetails } from "@/lib/credential-checks";
import { sql, sqlOne, withTransaction } from "@/lib/db";
import { isSpecialLocation, normalizeCountry } from "@/lib/geo";
import { getTradieByUserId } from "@/lib/queries";
import { listingExceedsPlanLimits } from "@/lib/subscription-plans";
import { planLimitsForUser } from "@/lib/subscriptions";
import { cleanBusinessName, cleanText, jsonError, jsonOk } from "@/lib/validate";

export async function POST(request: Request) {
  return withRole(["tradie"], async (user) => {
    const body = await readJson(request);
    if (!body) return jsonError("Invalid request");
    const businessName = cleanBusinessName(body.businessName, 80);
    const trade = typeof body.trade === "string" && isTradeSlug(body.trade) ? body.trade : "";
    const region = typeof body.region === "string" && isActiveRegion(body.region.trim()) ? body.region.trim() : "";
    const chosen = normalizeCountry(typeof body.country === "string" ? body.country : "");
    // This step offers real countries only. Worldwide coverage is chosen on the full profile, and is kept if already set.
    const country = isSpecialLocation(chosen) ? "" : chosen;
    const suburb = cleanText(body.suburb, 80) || null;
    const abn = cleanText(body.abn, 40) || null;
    const phone = cleanText(body.phone, 30) || null;
    if (!businessName || !trade || !region) {
      return jsonError("Business name, trade, and service area are required to save this step.");
    }
    const limits = await planLimitsForUser(user.id);
    const limitError = listingExceedsPlanLimits(limits, [trade], [region]);
    if (limitError) return jsonError(limitError);
    const existing = await getTradieByUserId(user.id);
    const profileId = existing
      ? existing.id
      : (
          await sqlOne<{ id: string }>(
            `insert into tradie_profiles (user_id, business_name, bio, abn, listing_status, setup_pending)
             values ($1, $2, '', $3, 'hidden', true)
             returning id`,
            [user.id, businessName, abn],
          )
        )?.id;
    if (!profileId) return jsonError("Could not save setup.", 500);
    await withTransaction(async (query) => {
      const before = await lockCheckedDetails(query, profileId);
      await query(`update tradie_profiles set business_name = $2, abn = coalesce($3, abn), country = coalesce($4, country) where id = $1`, [
        profileId,
        businessName,
        abn,
        country || null,
      ]);
      await query(`delete from tradie_trades where tradie_id = $1`, [profileId]);
      await query(`insert into tradie_trades (tradie_id, trade_slug) values ($1, $2)`, [profileId, trade]);
      const areas = await query<{ country: string | null }>(
        `delete from tradie_service_areas a using tradie_profiles p
         where a.tradie_id = $1 and a.region = $2 and p.id = a.tradie_id
         returning coalesce(a.country, p.country) as country`,
        [profileId, region],
      );
      await query(`delete from tradie_service_areas where tradie_id = $1`, [profileId]);
      await query(`insert into tradie_service_areas (tradie_id, region, suburb, country) values ($1, $2, $3, $4)`, [
        profileId,
        region,
        suburb,
        serviceAreaCountry(region, areas[0]?.country, { city: region, country }),
      ]);
      if (before) await clearStaleChecks(query, profileId, before);
    });
    if (phone) {
      await sql(
        `update users
         set phone = $2,
             phone_verified_at = case when phone is distinct from $2 then null else phone_verified_at end
         where id = $1`,
        [user.id, phone],
      );
    }
    return jsonOk({ ok: true, listingStatus: existing?.listing_status ?? "hidden" });
  });
}
