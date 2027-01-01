import { withRole, readJson } from "@/lib/api";
import { countryForRegion, currencyForRegion, isActiveRegion, isTradeSlug, serviceAreaCountry } from "@/lib/constants";
import { isNotApplicable, missingProfileDetails, NOT_APPLICABLE } from "@/lib/credentials";
import { isMistypedAbn } from "@/lib/legal-identity";
import { isSupportedCountry, isWorkMode, normalizeCountry } from "@/lib/geo";
import { clearStaleChecks, lockCheckedDetails } from "@/lib/credential-checks";
import { withTransaction } from "@/lib/db";
import { getTradieByUserId } from "@/lib/queries";
import { normalizeJobAlertRadius, resolveJobAlertPreference } from "@/lib/job-alerts";
import { persistLeadDeliveryPreference, validateLeadDeliveryChoice } from "@/lib/lead-delivery";
import { requirePrivacyConsent } from "@/lib/privacy-consent";
import { hasBusinessAdvertising } from "@/lib/credit-ledger";
import { clampAlertRadius, listingExceedsPlanLimits } from "@/lib/subscription-plans";
import { planLimitsForUser } from "@/lib/subscriptions";
import { parseExpiryDate } from "@/lib/tradie-documents";
import { cleanBusinessName, cleanMultiline, cleanText, cleanWebsite, jsonError, jsonOk, optionalNumber } from "@/lib/validate";

const EXPIRY_FIELDS = [
  "publicLiabilityExpiry",
  "insuranceExpiry",
  "licenceExpiry",
  "qualificationExpiry",
  "registrationExpiry",
  "ndisScreeningExpiry",
  "wwccExpiry",
] as const;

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

    const badDate = EXPIRY_FIELDS.find((field) => {
      const value = body[field];
      return typeof value === "string" && value.trim() !== "" && !parseExpiryDate(value);
    });
    if (badDate) return jsonError("Enter a real calendar date for each expiry date, or leave it blank.");

    const businessName = cleanBusinessName(body.businessName, 80);
    const bio = cleanMultiline(body.bio, 4000);
    const trades = Array.isArray(body.trades)
      ? [...new Set(body.trades.filter((t): t is string => typeof t === "string" && isTradeSlug(t)))]
      : [];
    const regions = Array.isArray(body.regions)
      ? [...new Set(body.regions.filter((r): r is string => typeof r === "string" && isActiveRegion(r.trim())))]
      : [];
    const extraCountry = normalizeCountry(typeof body.country === "string" ? body.country : "");
    const extraCity = typeof body.city === "string" ? body.city.trim().slice(0, 80) : "";
    if (extraCountry && extraCity && !regions.includes(extraCity)) regions.push(extraCity);
    if (extraCountry && regions.length === 0) regions.push(extraCountry);
    const typedCity = { city: extraCity, country: extraCountry };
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
      parseExpiryDate(body.publicLiabilityExpiry) ?? parseExpiryDate(body.insuranceExpiry);
    const insuranceProvider = publicLiabilityInsurer;
    const insurancePolicy = publicLiabilityPolicy;
    const insuranceExpiry = publicLiabilityExpiry;
    const hbcfProvider = cleanText(body.hbcfProvider, 80) || null;
    const hbcfPolicy = cleanText(body.hbcfPolicy, 80) || null;
    const qualificationName = cleanText(body.qualificationName, 120) || null;
    const qualificationNumber = cleanText(body.qualificationNumber, 80) || null;
    const qualificationInstitution = cleanText(body.qualificationInstitution, 120) || null;
    const professionalIndemnityInsurer = cleanText(body.professionalIndemnityInsurer, 80) || null;
    const professionalIndemnityPolicy = cleanText(body.professionalIndemnityPolicy, 80) || null;
    const legalName = cleanText(body.legalName, 120) || null;
    const registrationBody = cleanText(body.registrationBody, 80) || null;
    const registrationNumber =
      cleanText(body.registrationNumber, 80) ||
      cleanText(body.practisingCertificateNumber, 80) ||
      cleanText(body.tpbRegistrationNumber, 80) ||
      cleanText(body.afslNumber, 80) ||
      cleanText(body.creditLicenceNumber, 80) ||
      null;
    const registrationProfession = cleanText(body.registrationProfession, 80) || null;
    const registrationExpiry = parseExpiryDate(body.registrationExpiry);
    const medicareProviderNumber = cleanText(body.medicareProviderNumber, 40) || null;
    const ndisScreeningNumber = cleanText(body.ndisScreeningNumber, 80) || null;
    const ndisScreeningExpiry = parseExpiryDate(body.ndisScreeningExpiry);
    const wwccNumber = cleanText(body.wwccNumber, 80) || null;
    const wwccExpiry = parseExpiryDate(body.wwccExpiry);
    const policeCheckReference = cleanText(body.policeCheckReference, 80) || null;
    const whiteCardNumber = cleanText(body.whiteCardNumber, 80) || null;
    const arcLicenceNumber = cleanText(body.arcLicenceNumber, 80) || null;
    const practisingCertificateNumber = cleanText(body.practisingCertificateNumber, 80) || null;
    const tpbRegistrationNumber = cleanText(body.tpbRegistrationNumber, 80) || null;
    const afslNumber = cleanText(body.afslNumber, 80) || null;
    const creditLicenceNumber = cleanText(body.creditLicenceNumber, 80) || null;
    const rtoNumber = cleanText(body.rtoNumber, 40) || null;
    const trainerCredentialName = cleanText(body.trainerCredentialName, 120) || null;
    const trainerCredentialNumber = cleanText(body.trainerCredentialNumber, 80) || null;
    const trainingScope = cleanText(body.trainingScope, 500) || null;
    const foodRegistrationNumber = cleanText(body.foodRegistrationNumber, 80) || null;
    const workersCompInsurer = cleanText(body.workersCompInsurer, 80) || null;
    const workersCompPolicy = cleanText(body.workersCompPolicy, 80) || null;
    const jobAlertPreference = resolveJobAlertPreference(body.jobAlertChannel, body.jobAlertEmail);
    const jobAlertChannel = jobAlertPreference.channel;
    const jobAlertEmail = jobAlertPreference.email;
    const jobAlertRadiusKm = normalizeJobAlertRadius(body.jobAlertRadiusKm);
    const delivery = validateLeadDeliveryChoice({
      channel: body.leadDeliveryChannel ?? user.lead_delivery_channel ?? "email",
      email: user.email,
      phone: user.phone,
    });
    if (!delivery.ok) return jsonError(delivery.error);
    const consent = jobAlertChannel === "off" ? null : requirePrivacyConsent(body);
    if (consent && !consent.ok) return jsonError(consent.error, 400, { code: consent.code });
    const privacyAcceptedAt = consent && consent.ok ? consent.privacyAcceptedAt : null;
    const websiteRaw = typeof body.websiteUrl === "string" ? body.websiteUrl.trim() : "";
    const websiteUrl = isNotApplicable(websiteRaw) ? NOT_APPLICABLE : websiteRaw ? cleanWebsite(websiteRaw) : null;
    if (websiteRaw && !websiteUrl) {
      return jsonError("Enter a valid website address, such as https://example.com, or mark the website N/A.");
    }
    const logoRaw = typeof body.logoUrl === "string" ? body.logoUrl.trim() : "";
    const logoUrl = isNotApplicable(logoRaw) ? NOT_APPLICABLE : logoRaw ? cleanWebsite(logoRaw) : null;
    if (logoRaw && !logoUrl) {
      return jsonError("Enter a valid logo address, such as https://example.com/logo.png, or mark the logo N/A.");
    }
    const quoteFormMode = body.quoteFormMode === "own" ? "own" : "standard";
    const ownFormRaw = typeof body.ownQuoteFormUrl === "string" ? body.ownQuoteFormUrl.trim() : "";
    const ownQuoteFormUrl = ownFormRaw ? cleanWebsite(ownFormRaw) : null;
    if (quoteFormMode === "own" && !ownQuoteFormUrl) {
      return jsonError("Add the web address of your own quote form, or use the standard Uber Tradies quote form.");
    }
    const submitDocuments = body.submitDocuments === true;
    const licenceNumberToSave = licenceNumber;
    const licenceTypeToSave = licenceType;

    if (!businessName || trades.length === 0 || regions.length === 0) {
      return jsonError(
        "Business name, at least one trade or training category, and at least one service region are required.",
      );
    }
    const advertising = user.is_demo ? false : await hasBusinessAdvertising(user.id);
    const limits = await planLimitsForUser(user.id, advertising);
    const limitError = listingExceedsPlanLimits(limits, trades, regions);
    if (limitError) return jsonError(limitError);
    const allowedAlertRadiusKm = clampAlertRadius(jobAlertRadiusKm, limits);
    if (!bio) {
      return jsonError("Add a bio so clients can get to know you, your work, and your business.");
    }
    if (profileCountry && !isSupportedCountry(profileCountry) && !isActiveRegion(profileCountry)) {
      return jsonError("Choose a supported country, or Remote, Cross-Border, or International.");
    }
    const existingProfile = await getTradieByUserId(user.id);
    const areaCountry = (region: string) =>
      serviceAreaCountry(region, existingProfile?.region_countries?.[region], typedCity);
    const rateCurrency =
      typeof body.rateCurrency === "string" && body.rateCurrency.trim()
        ? body.rateCurrency.trim().toUpperCase().slice(0, 8)
        : currencyForRegion(regions[0], areaCountry(regions[0] ?? "") ?? profileCountry);
    if (isMistypedAbn(abn, profileCountry) && !existingProfile?.is_sample) {
      return jsonError("Enter a valid ABN, or the local business registration number, or mark ABN N/A.");
    }
    const missing = missingProfileDetails({
      websiteUrl,
      legalName,
      abn,
      licenceType,
      licenceNumber,
      publicLiabilityInsurer,
      publicLiabilityPolicy,
      hbcfProvider,
      hbcfPolicy,
      qualificationName,
      qualificationInstitution,
      qualificationNumber,
      registrationBody,
      registrationNumber,
      registrationProfession,
      medicareProviderNumber,
      ndisScreeningNumber,
      wwccNumber,
      policeCheckReference,
      professionalIndemnityInsurer,
      professionalIndemnityPolicy,
      whiteCardNumber,
      arcLicenceNumber,
      practisingCertificateNumber,
      tpbRegistrationNumber,
      afslNumber,
      creditLicenceNumber,
      rtoNumber,
      trainerCredentialName,
      trainerCredentialNumber,
      trainingScope,
      foodRegistrationNumber,
      workersCompInsurer,
      workersCompPolicy,
    });
    if (missing.length > 0) {
      return jsonError(
        `Provide each listed detail, or mark it N/A if it does not apply to this person, company, or business: ${missing.join(", ")}.`,
      );
    }

    const existing = existingProfile;
    const nextStatus =
      submitDocuments &&
      (abn ||
        licenceNumber ||
        insurancePolicy ||
        hbcfPolicy ||
        qualificationNumber ||
        professionalIndemnityPolicy ||
        registrationNumber ||
        ndisScreeningNumber ||
        wwccNumber)
        ? "Documents Submitted"
        : "Unverified";

    const profile = await withTransaction(async (query) => {
      const before = existing ? await lockCheckedDetails(query, existing.id) : null;
      const rows = existing
        ? await query<{ id: string }>(
            `update tradie_profiles set
               business_name = $2, bio = $3, hourly_rate_min = $4, hourly_rate_max = $5, callout_fee = $6,
               abn = $7, licence_number = $8, licence_type = $9, insurance_provider = $10, insurance_policy = $11,
               insurance_expiry = $12, availability = $13,
               verification_status = case when verification_status = 'Unverified' then $14 else verification_status end, country = $15,
               languages = $16, work_modes = $17, rate_currency = $18,
               public_liability_insurer = $19, public_liability_policy = $20, public_liability_expiry = $21,
               hbcf_provider = $22, hbcf_policy = $23, qualification_name = $24, qualification_number = $25,
               professional_indemnity_insurer = $26, professional_indemnity_policy = $27,
               legal_name = $28, registration_body = $29, registration_number = $30, registration_profession = $31,
               registration_expiry = $32, qualification_institution = $33, medicare_provider_number = $34,
               ndis_screening_number = $35, ndis_screening_expiry = $36, wwcc_number = $37, wwcc_expiry = $38,
               police_check_reference = $39, white_card_number = $40, arc_licence_number = $41,
               practising_certificate_number = $42, tpb_registration_number = $43, afsl_number = $44,
               credit_licence_number = $45, rto_number = $46, food_registration_number = $47,
               workers_comp_insurer = $48, workers_comp_policy = $49, trainer_credential_name = $50,
               trainer_credential_number = $51, training_scope = $52, website_url = $53, updated_at = now()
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
              licenceNumberToSave,
              licenceTypeToSave,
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
              legalName,
              registrationBody,
              registrationNumber,
              registrationProfession,
              registrationExpiry,
              qualificationInstitution,
              medicareProviderNumber,
              ndisScreeningNumber,
              ndisScreeningExpiry,
              wwccNumber,
              wwccExpiry,
              policeCheckReference,
              whiteCardNumber,
              arcLicenceNumber,
              practisingCertificateNumber,
              tpbRegistrationNumber,
              afslNumber,
              creditLicenceNumber,
              rtoNumber,
              foodRegistrationNumber,
              workersCompInsurer,
              workersCompPolicy,
              trainerCredentialName,
              trainerCredentialNumber,
              trainingScope,
              websiteUrl,
            ],
          )
        : await query<{ id: string }>(
            `insert into tradie_profiles (
               user_id, business_name, bio, hourly_rate_min, hourly_rate_max, callout_fee, abn, licence_number,
               licence_type, insurance_provider, insurance_policy, insurance_expiry, availability, verification_status,
               country, languages, work_modes, rate_currency, public_liability_insurer, public_liability_policy,
               public_liability_expiry, hbcf_provider, hbcf_policy, qualification_name, qualification_number,
               professional_indemnity_insurer, professional_indemnity_policy, legal_name, registration_body,
               registration_number, registration_profession, registration_expiry, qualification_institution,
               medicare_provider_number, ndis_screening_number, ndis_screening_expiry, wwcc_number, wwcc_expiry,
               police_check_reference, white_card_number, arc_licence_number, practising_certificate_number,
               tpb_registration_number, afsl_number, credit_licence_number, rto_number, food_registration_number,
               workers_comp_insurer, workers_comp_policy, trainer_credential_name, trainer_credential_number,
               training_scope, website_url
             ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35,$36,$37,$38,$39,$40,$41,$42,$43,$44,$45,$46,$47,$48,$49,$50,$51,$52,$53)
             returning id`,
            [
              user.id,
              businessName,
              bio,
              hourlyMin,
              hourlyMax,
              callout,
              abn,
              licenceNumberToSave,
              licenceTypeToSave,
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
              legalName,
              registrationBody,
              registrationNumber,
              registrationProfession,
              registrationExpiry,
              qualificationInstitution,
              medicareProviderNumber,
              ndisScreeningNumber,
              ndisScreeningExpiry,
              wwccNumber,
              wwccExpiry,
              policeCheckReference,
              whiteCardNumber,
              arcLicenceNumber,
              practisingCertificateNumber,
              tpbRegistrationNumber,
              afslNumber,
              creditLicenceNumber,
              rtoNumber,
              foodRegistrationNumber,
              workersCompInsurer,
              workersCompPolicy,
              trainerCredentialName,
              trainerCredentialNumber,
              trainingScope,
              websiteUrl,
            ],
          );
      const tradieId = rows[0]?.id;
      if (!tradieId) throw new Error("Profile save failed");
      await query(
        `update tradie_profiles
         set listing_status = 'active', setup_pending = false, updated_at = now()
         where id = $1 and setup_pending = true and listing_status = 'hidden'`,
        [tradieId],
      );
      await query(
        `update tradie_profiles
         set logo_url = $2, quote_form_mode = $3, own_quote_form_url = $4,
             job_alert_channel = $5, job_alert_radius_km = $6,
             lead_delivery_channel = $8, job_alert_email = $9,
             privacy_accepted_at = coalesce($7, privacy_accepted_at), updated_at = now()
         where id = $1`,
        [
          tradieId,
          logoUrl,
          quoteFormMode,
          ownQuoteFormUrl,
          jobAlertChannel,
          allowedAlertRadiusKm,
          privacyAcceptedAt,
          delivery.channel,
          jobAlertEmail,
        ],
      );
      await query(`update tradie_profiles set licence_expiry = $2, qualification_expiry = $3 where id = $1`, [
        tradieId,
        parseExpiryDate(body.licenceExpiry),
        parseExpiryDate(body.qualificationExpiry),
      ]);
      await query("delete from tradie_trades where tradie_id = $1", [tradieId]);
      for (const trade of trades) {
        await query("insert into tradie_trades (tradie_id, trade_slug) values ($1, $2)", [tradieId, trade]);
      }
      await query("delete from tradie_service_areas where tradie_id = $1", [tradieId]);
      for (const region of regions) {
        await query("insert into tradie_service_areas (tradie_id, region, country, work_mode) values ($1, $2, $3, $4)", [
          tradieId,
          region,
          areaCountry(region),
          workModes[0] ?? null,
        ]);
      }
      // After the trades and areas, because a licence check covers only the ones it was made for.
      if (before) await clearStaleChecks(query, tradieId, before);
      return tradieId;
    });

    await persistLeadDeliveryPreference({ userId: user.id, tradieId: profile, channel: delivery.channel });
    return jsonOk({ profile: await getTradieByUserId(user.id), id: profile });
  });
}
