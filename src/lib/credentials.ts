import { countryForRegion, isAustralianRegion, TRADES } from "./constants";

export const HBCF_JOB_THRESHOLD = 20000;
export const NOT_APPLICABLE = "N/A";

export function isNotApplicable(value?: string | null): boolean {
  return typeof value === "string" && /^(n\/?a|not applicable)$/i.test(value.trim());
}

export function credentialProvided(value?: string | null): boolean {
  return Boolean(value && value.trim());
}

export type CredentialField =
  | "legalName"
  | "abn"
  | "licence"
  | "publicLiability"
  | "hbcf"
  | "qualification"
  | "professionalRegistration"
  | "medicalRegistration"
  | "medicareProvider"
  | "ndisScreening"
  | "wwcc"
  | "policeCheck"
  | "professionalIndemnity"
  | "whiteCard"
  | "arcLicence"
  | "practisingCertificate"
  | "tpbRegistration"
  | "afsl"
  | "creditLicence"
  | "rtoNumber"
  | "trainerCredential"
  | "trainingScope"
  | "foodRegistration"
  | "workersComp";

export type CredentialRequirement = {
  field: CredentialField;
  label: string;
  required: boolean;
  note: string;
};

const TRADE_LICENCE = new Set([
  "electrical",
  "plumbing",
  "carpentry",
  "landscaping-pools",
  "building",
  "roofing",
  "painting",
  "hvac",
  "solar",
  "civil",
  "mechanics",
  "welding",
]);

const HBCF_TRADES = new Set(["building", "carpentry", "landscaping-pools", "roofing"]);

const PUBLIC_LIABILITY = new Set([
  ...TRADE_LICENCE,
  "general-labour",
  "cleaning",
  "hospitality",
  "transport-logistics",
  "other-skill",
  "other-business",
  "consulting",
  "it-technology",
  "creative-media",
]);

const QUALIFICATION = new Set([
  "nurse-education",
  "trade-education",
  "teaching",
  "english-teaching",
  "tutoring",
  "workplace-training",
  "other-training",
  "nursing",
  "medicine",
  "allied-health",
  "care-support",
  "ndis-support",
  "ndis-coordination",
  "ndis-plan-management",
  "ndis-allied-health",
]);

const MEDICAL_REGISTRATION = new Set([
  "nursing",
  "medicine",
  "allied-health",
  "ndis-allied-health",
  "nurse-education",
]);

const MEDICARE_PROVIDER = new Set(["medicine", "allied-health", "ndis-allied-health"]);

const PROFESSIONAL_REGISTRATION = new Set([
  "engineering",
  "architecture-design",
  "surveying",
  "teaching",
]);

const NDIS_SCREENING = new Set([
  "care-support",
  "ndis-support",
  "ndis-coordination",
  "ndis-plan-management",
  "ndis-allied-health",
]);

const WWCC = new Set([
  "teaching",
  "english-teaching",
  "tutoring",
  "care-support",
  "ndis-support",
  "nurse-education",
]);

const POLICE_CHECK = new Set(["care-support", "ndis-support", "ndis-coordination", "ndis-allied-health"]);

const TRAINING_PROVIDERS = new Set([
  "nurse-education",
  "trade-education",
  "teaching",
  "english-teaching",
  "tutoring",
  "workplace-training",
  "other-training",
]);

const WHITE_CARD = new Set([
  "electrical",
  "plumbing",
  "carpentry",
  "landscaping-pools",
  "building",
  "roofing",
  "painting",
  "hvac",
  "solar",
  "civil",
  "welding",
  "general-labour",
]);

const PROFESSIONAL_INDEMNITY = new Set([
  "nursing",
  "medicine",
  "allied-health",
  "ndis-coordination",
  "ndis-plan-management",
  "ndis-allied-health",
  "engineering",
  "architecture-design",
  "surveying",
  "legal-services",
  "accounting",
  "consulting",
  "insurance-broking",
  "insurer",
  "money-broking",
  "lending",
  "financial-services",
  "nurse-education",
  "trade-education",
  "teaching",
]);

function tradeGroup(slug: string): string {
  return TRADES.find((trade) => trade.slug === slug)?.group ?? "";
}

export function credentialsForTrades(trades: readonly string[]): CredentialRequirement[] {
  const selected = trades.filter(Boolean);
  const requirements: CredentialRequirement[] = [
    {
      field: "legalName",
      label: "Legal name",
      required: true,
      note: "Every independent provider needs a legal name so the listing can be identified and cross-checked.",
    },
    {
      field: "abn",
      label: "ABN or business registration",
      required: true,
      note: "Every listed business needs an ABN, or the local business registration number outside Australia.",
    },
  ];

  if (selected.some((trade) => TRADE_LICENCE.has(trade) || tradeGroup(trade) === "trade")) {
    requirements.push({
      field: "licence",
      label: "Trade or building licence number",
      required: true,
      note: "List the trade or building licence class and number for the work and location.",
    });
  }

  if (selected.some((trade) => PUBLIC_LIABILITY.has(trade) || tradeGroup(trade) === "trade" || tradeGroup(trade) === "business")) {
    requirements.push({
      field: "publicLiability",
      label: "Public and products liability",
      required: true,
      note: "List the insurer name and policy number for public and products liability cover.",
    });
  }

  if (selected.some((trade) => HBCF_TRADES.has(trade))) {
    requirements.push({
      field: "hbcf",
      label: "HBCF provider",
      required: true,
      note: "In Australia, list the Home Building Compensation Fund provider. Outside Australia, mark N/A if this cover does not apply. The HBCF policy number is required when quoting an Australian residential job over $20,000.",
    });
  }

  if (selected.some((trade) => MEDICAL_REGISTRATION.has(trade))) {
    requirements.push({
      field: "medicalRegistration",
      label: "Medical registration body and registration number",
      required: true,
      note: "List the Ahpra or local medical registration body, profession, and registration number so the listing can be cross-checked on the official register.",
    });
  }

  if (selected.some((trade) => MEDICARE_PROVIDER.has(trade))) {
    requirements.push({
      field: "medicareProvider",
      label: "Medicare provider number",
      required: selected.includes("medicine"),
      note: "List the Medicare provider number where the practitioner bills Medicare or holds a provider number.",
    });
  }

  if (selected.some((trade) => PROFESSIONAL_REGISTRATION.has(trade))) {
    requirements.push({
      field: "professionalRegistration",
      label: "Licence, registration, or practising number",
      required: true,
      note: "List the professional licence, practising certificate, teacher registration, AFSL, or other required registration number.",
    });
  }

  if (selected.some((trade) => QUALIFICATION.has(trade))) {
    requirements.push({
      field: "qualification",
      label: "Qualification, institution, and certificate number",
      required: true,
      note: "List the qualification name, issuing institution, and certificate or qualification number.",
    });
  }

  if (selected.some((trade) => NDIS_SCREENING.has(trade))) {
    requirements.push({
      field: "ndisScreening",
      label: "NDIS Worker Screening Check number",
      required: true,
      note: "List the NDIS Worker Screening Check number and expiry for NDIS or care work that requires screening.",
    });
  }

  if (selected.some((trade) => WWCC.has(trade))) {
    requirements.push({
      field: "wwcc",
      label: "Working With Children Check number",
      required: true,
      note: "List the Working With Children Check number and expiry where the work involves children.",
    });
  }

  if (selected.some((trade) => POLICE_CHECK.has(trade))) {
    requirements.push({
      field: "policeCheck",
      label: "National Police Check reference",
      required: true,
      note: "List the National Police Check reference used for care or NDIS work.",
    });
  }

  if (selected.some((trade) => PROFESSIONAL_INDEMNITY.has(trade))) {
    requirements.push({
      field: "professionalIndemnity",
      label: "Professional indemnity insurer and policy number",
      required: true,
      note: "List the professional indemnity insurer and policy number.",
    });
  }

  if (selected.some((trade) => WHITE_CARD.has(trade))) {
    requirements.push({
      field: "whiteCard",
      label: "White card number",
      required: true,
      note: "Construction work needs a general construction induction card, commonly called a white card.",
    });
  }

  if (selected.includes("hvac")) {
    requirements.push({
      field: "arcLicence",
      label: "ARC refrigerant handling licence number",
      required: true,
      note: "Handling refrigerant needs an Australian Refrigeration Council refrigerant handling licence.",
    });
  }

  if (selected.includes("legal-services")) {
    requirements.push({
      field: "practisingCertificate",
      label: "Practising certificate number",
      required: true,
      note: "Lawyers and solicitors need a current practising certificate before engaging in legal practice.",
    });
  }

  if (selected.includes("accounting")) {
    requirements.push({
      field: "tpbRegistration",
      label: "Tax Practitioners Board registration number",
      required: true,
      note: "Tax agent and BAS agent services for a fee need a Tax Practitioners Board registration number.",
    });
  }

  if (selected.includes("insurance-broking") || selected.includes("insurer") || selected.includes("financial-services")) {
    requirements.push({
      field: "afsl",
      label: "AFSL, authorised representative, or local insurance licence number",
      required: true,
      note: "Insurance broking, insurers, and other financial services need an AFSL or authorised representative number in Australia, or the equivalent licence in the country where they work.",
    });
  }

  if (selected.includes("money-broking") || selected.includes("lending")) {
    requirements.push({
      field: "creditLicence",
      label: "Credit licence, credit representative, or local finance licence number",
      required: true,
      note: "Finance broking and lending need an Australian Credit Licence or credit representative number in Australia, or the equivalent licence in the country where they work.",
    });
  }

  if (selected.some((trade) => TRAINING_PROVIDERS.has(trade))) {
    const accreditedTraining = selected.some((trade) =>
      ["nurse-education", "trade-education", "workplace-training", "other-training"].includes(trade),
    );
    requirements.push({
      field: "rtoNumber",
      label: "RTO or training provider number",
      required: accreditedTraining,
      note: "Trainers and training providers must list the RTO number, or the provider number of the registered organisation they deliver under.",
    });
    requirements.push({
      field: "trainerCredential",
      label: "Trainer and assessor credential and certificate number",
      required: true,
      note: "List the trainer credential, such as TAE40122 Certificate IV in Training and Assessment, and the certificate number.",
    });
    requirements.push({
      field: "trainingScope",
      label: "Training scope or units delivered",
      required: true,
      note: "List the qualifications, units, or courses the trainer or provider is approved or qualified to deliver.",
    });
  }

  if (selected.includes("hospitality")) {
    requirements.push({
      field: "foodRegistration",
      label: "Food business registration or notification number",
      required: true,
      note: "Food businesses must notify or register with the local council before trading.",
    });
  }

  if (selected.length > 0) {
    requirements.push({
      field: "workersComp",
      label: "Workers compensation insurer and policy number",
      required: true,
      note: "List workers compensation cover, or mark N/A if this person, company, or business does not employ workers.",
    });
  }

  if (selected.includes("apprentices")) {
    requirements.push({
      field: "qualification",
      label: "Training or apprenticeship details",
      required: false,
      note: "Apprentices and trainees should list the training arrangement or qualification they are working toward. A learner listing is not a trade licence.",
    });
  }

  if (selected.includes("transport-logistics")) {
    requirements.push({
      field: "licence",
      label: "Driver, operator, or vehicle licence",
      required: true,
      note: "List the driver, operator, or vehicle licence number required for the transport work.",
    });
  }

  if (selected.includes("hospitality")) {
    requirements.push({
      field: "licence",
      label: "Food, liquor, or venue licence",
      required: false,
      note: "List any food, liquor, or venue licence number that applies to the hospitality business.",
    });
  }

  return uniqueRequirements(requirements);
}

function uniqueRequirements(requirements: CredentialRequirement[]): CredentialRequirement[] {
  const seen = new Set<string>();
  return requirements.filter((item) => {
    const key = `${item.field}:${item.label}`;
    if (seen.has(item.field) && item.field !== "licence" && item.field !== "qualification") return false;
    if (seen.has(key)) return false;
    seen.add(item.field);
    seen.add(key);
    return true;
  });
}

export function jobIsAustralian(country?: string | null, region?: string | null): boolean {
  const nation = (country ?? "").trim() || countryForRegion(region);
  if (nation === "Australia") return true;
  return Boolean(region && isAustralianRegion(region));
}

export function isCommercialJob(propertyKind?: string | null): boolean {
  return propertyKind === "commercial";
}

export function jobNeedsHbcf(
  trade: string,
  budgetMin?: number | null,
  budgetMax?: number | null,
  quotePrice?: number | null,
  location?: { country?: string | null; region?: string | null; propertyKind?: string | null },
): boolean {
  if (!HBCF_TRADES.has(trade)) return false;
  if (location && !jobIsAustralian(location.country, location.region)) return false;
  if (isCommercialJob(location?.propertyKind)) return false;
  const high = Math.max(budgetMin ?? 0, budgetMax ?? 0, quotePrice ?? 0);
  return high > HBCF_JOB_THRESHOLD;
}

export function missingHbcfForJob(
  trade: string,
  budgetMin: number | null | undefined,
  budgetMax: number | null | undefined,
  quotePrice: number | null | undefined,
  values: Pick<CredentialValues, "hbcfProvider" | "hbcfPolicy">,
  location?: { country?: string | null; region?: string | null; propertyKind?: string | null },
): string[] {
  if (!jobNeedsHbcf(trade, budgetMin, budgetMax, quotePrice, location)) return [];
  const missing: string[] = [];
  if (!credentialProvided(values.hbcfProvider)) missing.push("HBCF provider");
  if (!credentialProvided(values.hbcfPolicy)) missing.push("HBCF policy number");
  return missing;
}

export function needsMedicalRegistration(trades: readonly string[]): boolean {
  return trades.some((trade) => MEDICAL_REGISTRATION.has(trade));
}

export type CredentialValues = {
  legalName?: string | null;
  abn?: string | null;
  licenceType?: string | null;
  licenceNumber?: string | null;
  publicLiabilityInsurer?: string | null;
  publicLiabilityPolicy?: string | null;
  hbcfProvider?: string | null;
  hbcfPolicy?: string | null;
  qualificationName?: string | null;
  qualificationInstitution?: string | null;
  qualificationNumber?: string | null;
  registrationBody?: string | null;
  registrationNumber?: string | null;
  registrationProfession?: string | null;
  medicareProviderNumber?: string | null;
  ndisScreeningNumber?: string | null;
  wwccNumber?: string | null;
  policeCheckReference?: string | null;
  professionalIndemnityInsurer?: string | null;
  professionalIndemnityPolicy?: string | null;
  whiteCardNumber?: string | null;
  arcLicenceNumber?: string | null;
  practisingCertificateNumber?: string | null;
  tpbRegistrationNumber?: string | null;
  afslNumber?: string | null;
  creditLicenceNumber?: string | null;
  rtoNumber?: string | null;
  trainerCredentialName?: string | null;
  trainerCredentialNumber?: string | null;
  trainingScope?: string | null;
  foodRegistrationNumber?: string | null;
  workersCompInsurer?: string | null;
  workersCompPolicy?: string | null;
};

export function missingProfileDetails(values: CredentialValues & { websiteUrl?: string | null }): string[] {
  const missing: string[] = [];
  const need = (label: string, ...fields: Array<string | null | undefined>) => {
    if (fields.some((field) => !credentialProvided(field))) missing.push(label);
  };
  need("Legal name", values.legalName);
  need("ABN or business registration", values.abn);
  need("Website", values.websiteUrl);
  need("Trade or building licence number", values.licenceNumber);
  need("Public and products liability", values.publicLiabilityInsurer, values.publicLiabilityPolicy);
  need("HBCF provider", values.hbcfProvider);
  need("HBCF policy number", values.hbcfPolicy);
  need("Medical registration", values.registrationBody, values.registrationProfession, values.registrationNumber);
  need("Medicare provider number", values.medicareProviderNumber);
  need("Qualification", values.qualificationName, values.qualificationInstitution, values.qualificationNumber);
  need("NDIS Worker Screening Check number", values.ndisScreeningNumber);
  need("Working With Children Check number", values.wwccNumber);
  need("National Police Check reference", values.policeCheckReference);
  need("Professional indemnity", values.professionalIndemnityInsurer, values.professionalIndemnityPolicy);
  need("White card number", values.whiteCardNumber);
  need("ARC refrigerant handling licence number", values.arcLicenceNumber);
  need("Practising certificate number", values.practisingCertificateNumber);
  need("Tax Practitioners Board registration number", values.tpbRegistrationNumber);
  need("AFSL, authorised representative, or local insurance licence number", values.afslNumber);
  need("Credit licence, credit representative, or local finance licence number", values.creditLicenceNumber);
  need("RTO or training provider number", values.rtoNumber);
  need("Trainer and assessor credential", values.trainerCredentialName, values.trainerCredentialNumber);
  need("Training scope or units delivered", values.trainingScope);
  need("Food business registration or notification number", values.foodRegistrationNumber);
  need("Workers compensation", values.workersCompInsurer, values.workersCompPolicy);
  return missing;
}

export function missingCredentialLabels(trades: readonly string[], values: CredentialValues): string[] {
  const missing: string[] = [];
  for (const requirement of credentialsForTrades(trades)) {
    if (!requirement.required) continue;
    if (requirement.field === "legalName" && !credentialProvided(values.legalName)) missing.push(requirement.label);
    if (requirement.field === "abn" && !credentialProvided(values.abn)) missing.push(requirement.label);
    if (requirement.field === "licence" && !credentialProvided(values.licenceNumber)) missing.push(requirement.label);
    if (
      requirement.field === "professionalRegistration" &&
      !credentialProvided(values.registrationNumber) &&
      !credentialProvided(values.licenceNumber)
    ) {
      missing.push(requirement.label);
    }
    if (
      requirement.field === "medicalRegistration" &&
      (!credentialProvided(values.registrationBody) ||
        !credentialProvided(values.registrationNumber) ||
        !credentialProvided(values.registrationProfession))
    ) {
      missing.push(requirement.label);
    }
    if (requirement.field === "medicareProvider" && !credentialProvided(values.medicareProviderNumber)) {
      missing.push(requirement.label);
    }
    if (
      requirement.field === "publicLiability" &&
      (!credentialProvided(values.publicLiabilityInsurer) || !credentialProvided(values.publicLiabilityPolicy))
    ) {
      missing.push(requirement.label);
    }
    if (requirement.field === "hbcf" && !credentialProvided(values.hbcfProvider)) missing.push(requirement.label);
    if (
      requirement.field === "qualification" &&
      (!credentialProvided(values.qualificationName) ||
        !credentialProvided(values.qualificationNumber) ||
        !credentialProvided(values.qualificationInstitution))
    ) {
      missing.push(requirement.label);
    }
    if (requirement.field === "ndisScreening" && !credentialProvided(values.ndisScreeningNumber)) {
      missing.push(requirement.label);
    }
    if (requirement.field === "wwcc" && !credentialProvided(values.wwccNumber)) missing.push(requirement.label);
    if (requirement.field === "policeCheck" && !credentialProvided(values.policeCheckReference)) {
      missing.push(requirement.label);
    }
    if (
      requirement.field === "professionalIndemnity" &&
      (!credentialProvided(values.professionalIndemnityInsurer) || !credentialProvided(values.professionalIndemnityPolicy))
    ) {
      missing.push(requirement.label);
    }
    if (requirement.field === "whiteCard" && !credentialProvided(values.whiteCardNumber)) missing.push(requirement.label);
    if (requirement.field === "arcLicence" && !credentialProvided(values.arcLicenceNumber)) missing.push(requirement.label);
    if (requirement.field === "practisingCertificate" && !credentialProvided(values.practisingCertificateNumber)) {
      missing.push(requirement.label);
    }
    if (requirement.field === "tpbRegistration" && !credentialProvided(values.tpbRegistrationNumber)) {
      missing.push(requirement.label);
    }
    if (requirement.field === "afsl" && !credentialProvided(values.afslNumber)) missing.push(requirement.label);
    if (requirement.field === "creditLicence" && !credentialProvided(values.creditLicenceNumber)) {
      missing.push(requirement.label);
    }
    if (requirement.field === "rtoNumber" && !credentialProvided(values.rtoNumber)) missing.push(requirement.label);
    if (
      requirement.field === "trainerCredential" &&
      (!credentialProvided(values.trainerCredentialName) || !credentialProvided(values.trainerCredentialNumber))
    ) {
      missing.push(requirement.label);
    }
    if (requirement.field === "trainingScope" && !credentialProvided(values.trainingScope)) missing.push(requirement.label);
    if (requirement.field === "foodRegistration" && !credentialProvided(values.foodRegistrationNumber)) {
      missing.push(requirement.label);
    }
    if (
      requirement.field === "workersComp" &&
      (!credentialProvided(values.workersCompInsurer) || !credentialProvided(values.workersCompPolicy))
    ) {
      missing.push(requirement.label);
    }
  }
  return missing;
}
