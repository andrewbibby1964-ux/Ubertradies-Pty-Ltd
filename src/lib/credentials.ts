import { TRADES } from "./constants";

export const HBCF_JOB_THRESHOLD = 20000;

export type CredentialField =
  | "abn"
  | "licence"
  | "publicLiability"
  | "hbcf"
  | "qualification"
  | "professionalRegistration"
  | "professionalIndemnity";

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

const PROFESSIONAL_REGISTRATION = new Set([
  "nursing",
  "medicine",
  "allied-health",
  "ndis-allied-health",
  "engineering",
  "architecture-design",
  "surveying",
  "legal-services",
  "accounting",
  "insurance-broking",
  "money-broking",
  "lending",
  "financial-services",
  "teaching",
  "nurse-education",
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
      label: "HBCF provider and policy number",
      required: true,
      note: "Home Building Compensation Fund cover is required for residential building jobs over $20,000. List the HBCF provider and policy number.",
    });
  }

  if (selected.some((trade) => PROFESSIONAL_REGISTRATION.has(trade))) {
    requirements.push({
      field: "professionalRegistration",
      label: "Licence, registration, or practising number",
      required: true,
      note: "List the professional licence, Ahpra registration, practising certificate, AFSL, or other required registration number.",
    });
  }

  if (selected.some((trade) => QUALIFICATION.has(trade))) {
    requirements.push({
      field: "qualification",
      label: "Qualification",
      required: true,
      note: "List the qualification name and certificate, registration, or student number where a qualification is required.",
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
  const seen = new Set<CredentialField>();
  return requirements.filter((item) => {
    if (seen.has(item.field)) return false;
    seen.add(item.field);
    return true;
  });
}

export function jobNeedsHbcf(trade: string, budgetMin?: number | null, budgetMax?: number | null): boolean {
  if (!HBCF_TRADES.has(trade) && trade !== "building") return false;
  const high = Math.max(budgetMin ?? 0, budgetMax ?? 0);
  return high > HBCF_JOB_THRESHOLD;
}

export type CredentialValues = {
  abn?: string | null;
  licenceType?: string | null;
  licenceNumber?: string | null;
  publicLiabilityInsurer?: string | null;
  publicLiabilityPolicy?: string | null;
  hbcfProvider?: string | null;
  hbcfPolicy?: string | null;
  qualificationName?: string | null;
  qualificationNumber?: string | null;
  professionalIndemnityInsurer?: string | null;
  professionalIndemnityPolicy?: string | null;
};

export function missingCredentialLabels(trades: readonly string[], values: CredentialValues): string[] {
  const missing: string[] = [];
  for (const requirement of credentialsForTrades(trades)) {
    if (!requirement.required) continue;
    if (requirement.field === "abn" && !values.abn) missing.push(requirement.label);
    if (requirement.field === "licence" && !values.licenceNumber) missing.push(requirement.label);
    if (requirement.field === "professionalRegistration" && !values.licenceNumber) missing.push(requirement.label);
    if (requirement.field === "publicLiability" && (!values.publicLiabilityInsurer || !values.publicLiabilityPolicy)) {
      missing.push(requirement.label);
    }
    if (requirement.field === "hbcf" && (!values.hbcfProvider || !values.hbcfPolicy)) missing.push(requirement.label);
    if (requirement.field === "qualification" && (!values.qualificationName || !values.qualificationNumber)) {
      missing.push(requirement.label);
    }
    if (
      requirement.field === "professionalIndemnity" &&
      (!values.professionalIndemnityInsurer || !values.professionalIndemnityPolicy)
    ) {
      missing.push(requirement.label);
    }
  }
  return missing;
}
