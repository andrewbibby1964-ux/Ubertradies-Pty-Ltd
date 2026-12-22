import { withRole, readJson } from "@/lib/api";
import { countryForRegion, currencyForRegion, isActiveRegion, isTradeSlug } from "@/lib/constants";
import { missingCredentialLabels } from "@/lib/credentials";
import { isSupportedCountry, isWorkMode, normalizeCountry } from "@/lib/geo";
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
      ? [...new Set(body.regions.filter((r): r is string => typeof r === "string" && isActiveRegion(r.trim())))]
      : [];
    const extraCountry = normalizeCountry(typeof body.country === "string" ? body.country : "");
    const extraCity = typeof body.city === "string" ? body.city.trim().slice(0, 80) : "";
    if (extraCountry && extraCity && !regions.includes(extraCity)) regions.push(extraCity);
    if (extraCountry && !extraCity && !regions.includes(extraCountry)) regions.push(extraCountry);
    const languages = Array.isArray(body.languages)
      ? [...new Set(body.languages.filter((item): item is string => typeof item === "string" && item.trim().length > 0))].slice(
          0,
          12,
        )
      : [];
    const workModes = Array.isArray(body.workModes)
      ? [...new Set(body.workModes.filter((item): item is string => typeof item === "string" && isWorkMode(item)))]
      : [];
    const profileCountry = extraCountry || countryForRegion(regions[0]) || null;
    const rateCurrency =
      typeof body.rateCurrency === "string" && body.rateCurrency.trim()
        ? body.rateCurrency.trim().toUpperCase().slice(0, 8)
        : currencyForRegion(regions[0], profileCountry);
    const availability =
      body.availability === "limited" || body.availability === "booked" ? body.availability : "available";
    const hourlyMin = optionalNumber(body.hourlyRateMin);
    const hourlyMax = optionalNumber(body.hourlyRateMax);
    const callout = optionalNumber(body.calloutFee);
    const abn = cleanText(body.abn, 40) || null;
    const licenceNumber = cleanText(body.licenceNumber, 60) || null;
    const licenceType = cleanText(body.licenceType, 80) || null;
    const publicLiabilityInsurer =
      cleanText(body.publicLiabilityInsurer, 80) || cleanText(body.insuranceProvider, 80) || null;
    const publicLiabilityPolicy =
      cleanText(body.publicLiabilityPolicy, 80) || cleanText(body.insurancePolicy, 80) || null;
    const publicLiabilityExpiry =
      typeof body.publicLiabilityExpiry === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.publicLiabilityExpiry)
        ? body.publicLiabilityExpiry
        : typeof body.insuranceExpiry === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.insuranceExpiry)
          ? body.insuranceExpiry
          : null;
    const insuranceProvider = publicLiabilityInsurer;
    const insurancePolicy = publicLiabilityPolicy;
    const insuranceExpiry = publicLiabilityExpiry;
    const hbcfProvider = cleanText(body.hbcfProvider, 80) || null;
    const hbcfPolicy = cleanText(body.hbcfPolicy, 80) || null;
    const qualificationName = cleanText(body.qualificationName, 120) || null;
    const qualificationNumber = cleanText(body.qualificationNumber, 80) || null;
    const professionalIndemnityInsurer = cleanText(body.professionalIndemnityInsurer, 80) || null;
    const professionalIndemnityPolicy = cleanText(body.professionalIndemnityPolicy, 80) || null;
    const submitDocuments = body.submitDocuments === true;

    if (!businessName || trades.length === 0 || regions.length === 0) {
      return jsonError(
        "Business name, at least one trade or training category, and at least one service region are required.",
      );
    }
    if (profileCountry && !isSupportedCountry(profileCountry) && !isActiveRegion(profileCountry)) {
      return jsonError("Choose a supported country, or Remote, Cross-Border, or International.");
    }
    const missing = missingCredentialLabels(trades, {
      abn,
      licenceType,
      licenceNumber,
      publicLiabilityInsurer,
      publicLiabilityPolicy,
      hbcfProvider,
      hbcfPolicy,
      qualificationName,
      qualificationNumber,
      professionalIndemnityInsurer,
      professionalIndemnityPolicy,
    });
    if (missing.length > 0) {
      return jsonError(`Add the required details for the selected categories: ${missing.join(", ")}.`);
    }

    const existing = await getTradieByUserId(user.id);
    let nextStatus = existing?.verification_status ?? "Unverified";
    if (
      submitDocuments &&
      (abn ||
        licenceNumber ||
        insurancePolicy ||
        hbcfPolicy ||
        qualificationNumber ||
        professionalIndemnityPolicy)
    ) {
      if (nextStatus === "Unverified") nextStatus = "Documents Submitted";
    }

    const profile = await withTransaction(async (query) => {
      const rows = existing
        ? await query<{ id: string }>(
            `update tradie_profiles set
               business_name = $2, bio = $3, hourly_rate_min = $4, hourly_rate_max = $5, callout_fee = $6,
               abn = $7, licence_number = $8, licence_type = $9, insurance_provider = $10, insurance_policy = $11,
               insurance_expiry = $12, availability = $13, verification_status = $14, country = $15,
               languages = $16, work_modes = $17, rate_currency = $18,
               public_liability_insurer = $19, public_liability_policy = $20, public_liability_expiry = $21,
               hbcf_provider = $22, hbcf_policy = $23, qualification_name = $24, qualification_number = $25,
               professional_indemnity_insurer = $26, professional_indemnity_policy = $27, updated_at = now()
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
              profileCountry,
              languages,
              workModes,
              rateCurrency,
              publicLiabilityInsurer,
              publicLiabilityPolicy,
              publicLiabilityExpiry,
              hbcfProvider,
              hbcfPolicy,
              qualificationName,
              qualificationNumber,
              professionalIndemnityInsurer,
              professionalIndemnityPolicy,
            ],
          )
        : await query<{ id: string }>(
            `insert into tradie_profiles (
               user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number,
               licence_type, insurance_provider, insurance_policy, insurance_expiry, availability, verification_status,
               country, languages, work_modes, rate_currency, public_liability_insurer, public_liability_policy,
               public_liability_expiry, hbcf_provider, hbcf_policy, qualification_name, qualification_number,
               professional_indemnity_insurer, professional_indemnity_policy
             ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27)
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
              profileCountry,
              languages,
              workModes,
              rateCurrency,
              publicLiabilityInsurer,
              publicLiabilityPolicy,
              publicLiabilityExpiry,
              hbcfProvider,
              hbcfPolicy,
              qualificationName,
              qualificationNumber,
              professionalIndemnityInsurer,
              professionalIndemnityPolicy,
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
        await query("insert into tradie_service_areas (tradie_id, region, country, work_mode) values ($1, $2, $3, $4)", [
          tradieId,
          region,
          countryForRegion(region, extraCountry) || extraCountry || null,
          workModes[0] ?? null,
        ]);
      }
      return tradieId;
    });

    return jsonOk({ profile: await getTradieByUserId(user.id), id: profile });
  });
}
