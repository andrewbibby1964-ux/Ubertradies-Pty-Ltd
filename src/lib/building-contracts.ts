import { marketForRegion, type AustralianStateCode } from "./constants";

export type ContractRequirement = "required" | "recommended" | "not_required";

export type BuildingContractRule = {
  jurisdiction: string;
  authority: string;
  requirement: ContractRequirement;
  contractName: string;
  summary: string;
  officialUrl: string;
  officialContractUrl: string;
  coolingOff: string | null;
  needsStageSchedule: boolean;
};

const BUILDING_TRADES = new Set([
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
]);

const VIC_SINGLE_TRADES = new Set(["electrical", "plumbing", "painting"]);

const NSW_CONTRACTS = "https://www.nsw.gov.au/housing-and-construction/building-or-renovating-a-home/preparing/contracts";
const NSW_DOWNLOADS =
  "https://www.nsw.gov.au/housing-and-construction/building-or-renovating-a-home/preparing/contracts/download";

export const FAIR_TRADING_CONTRACTS = {
  downloads: NSW_DOWNLOADS,
  smallJobs:
    "https://www.nsw.gov.au/housing-and-construction/building-or-renovating-a-home/preparing/contracts/download/work-between-5000-and-20000",
  largeJobs:
    "https://www.nsw.gov.au/housing-and-construction/building-or-renovating-a-home/preparing/contracts/download/work-over-20000",
  consumerGuide:
    "https://www.nsw.gov.au/housing-and-construction/compliance-and-regulation/your-obligations-to-your-customers/how-to-use-consumer-building-guide/guide",
  ownerChecklist:
    "https://www.nsw.gov.au/housing-and-construction/building-or-renovating-a-home/preparing/contracts/owner-checklist",
} as const;

export const FAIR_TRADING_STYLE_CLAUSES: readonly { title: string; body: string }[] = [
  {
    title: "The parties",
    body: "The contract names the client and the contractor, including the name on the contractor licence and the licence number. Both parties date and sign it.",
  },
  {
    title: "The work",
    body: "The contract describes the work and attaches any plans or specifications. Those documents form part of the contract.",
  },
  {
    title: "The price",
    body: "The contract price is shown clearly. If the price can change, or is not yet known, the contract says so and explains why.",
  },
  {
    title: "Quality of construction",
    body: "The work must comply with the Building Code of Australia where the law requires it, and with the other codes, standards, and approvals that apply to the job.",
  },
  {
    title: "Statutory warranties",
    body: "The Home Building Act warranties apply even if they are not written out again. The work is to be done with due care and skill, with suitable materials, and in line with the contract and the law.",
  },
  {
    title: "Deposit and progress payments",
    body: "A large job is paid in stages that match work actually done. The full amount does not have to be paid at the front. In NSW the deposit is limited to 10 percent.",
  },
  {
    title: "Variations",
    body: "Any change to the work, plans, price, or time must be in writing and signed by both the client and the contractor before that extra work starts, unless urgent safety work is needed.",
  },
  {
    title: "Cooling-off and copies",
    body: "For NSW residential work over $20,000, the client has 5 clear business days to cool off after receiving the contract. The contractor must give the client a copy of the signed contract within 5 business days.",
  },
  {
    title: "Insurance and the Consumer Building Guide",
    body: "For NSW residential work over $5,000, the contractor must give the Consumer Building Guide before signing. For work over $20,000, Home Building Compensation cover is required and the client should see the certificate before paying a deposit.",
  },
  {
    title: "Disputes",
    body: "If a dispute arises, the parties should first try to resolve it between themselves, then use NSW Fair Trading or the local building regulator. Uber Tradies is not a party to the contract and does not decide the dispute.",
  },
];

export function fairTradingContractForAmount(amount?: number | null): {
  name: string;
  href: string;
  size: "small" | "large" | "recommended";
} {
  const value = amount ?? 0;
  if (value > 20000) {
    return {
      name: "Fair Trading home building contract for work over $20,000",
      href: FAIR_TRADING_CONTRACTS.largeJobs,
      size: "large",
    };
  }
  if (value > 5000) {
    return {
      name: "Fair Trading home building contract for work over $5,000 and up to $20,000",
      href: FAIR_TRADING_CONTRACTS.smallJobs,
      size: "small",
    };
  }
  return {
    name: "Fair Trading home building contracts",
    href: FAIR_TRADING_CONTRACTS.downloads,
    size: "recommended",
  };
}

export const BUILDING_CONTRACT_RULES: readonly BuildingContractRule[] = [
  {
    jurisdiction: "New South Wales",
    authority: "Building Commission NSW, formerly NSW Fair Trading",
    requirement: "required",
    contractName: "Fair Trading home building contract: small jobs over $5,000, large jobs over $20,000",
    summary:
      "Residential building work over $5,000 needs a written contract. Work from $5,000 to $20,000 uses the Fair Trading small jobs contract. Work over $20,000 uses the Fair Trading large jobs contract with a progress payment schedule, a 5 business day cooling-off period, and Home Building Compensation cover.",
    officialUrl: NSW_CONTRACTS,
    officialContractUrl: NSW_DOWNLOADS,
    coolingOff: "5 clear business days for residential work over $20,000",
    needsStageSchedule: true,
  },
  {
    jurisdiction: "Victoria",
    authority: "Consumer Affairs Victoria and the Building and Plumbing Commission",
    requirement: "required",
    contractName: "Major domestic building contract over $10,000",
    summary:
      "Domestic building work worth more than $10,000 needs a major domestic building contract before work starts, unless the job is only one listed single trade such as electrical, plumbing, or painting. The builder must give the Domestic Building Consumer Guide before signing.",
    officialUrl:
      "https://www.consumer.vic.gov.au/housing/building-and-renovating/plan-and-manage-your-building-project/contracts",
    officialContractUrl:
      "https://www.consumer.vic.gov.au/licensing-and-registration/builders-and-tradespeople/running-your-business/domestic-building-contracts/what-work-requires-a-building-contract",
    coolingOff: null,
    needsStageSchedule: false,
  },
  {
    jurisdiction: "Queensland",
    authority: "Queensland Building and Construction Commission",
    requirement: "required",
    contractName: "Level 1 contract over $3,300, Level 2 contract from $20,000",
    summary:
      "Domestic building work over $3,300 needs a written contract. Work from $3,301 to $19,999 uses a Level 1 contract. Work of $20,000 or more uses a Level 2 contract, and the QBCC Consumer Building Guide must be given before signing.",
    officialUrl: "https://www.qbcc.qld.gov.au/home-owner-hub/build-renovate/contracts-payments/contracts-agreement-types",
    officialContractUrl: "https://www.qbcc.qld.gov.au/running-your-business/contracts/domestic-building-contracts",
    coolingOff: "Cooling-off notice required on Level 1 and Level 2 contracts",
    needsStageSchedule: false,
  },
  {
    jurisdiction: "Western Australia",
    authority: "Building and Energy",
    requirement: "required",
    contractName: "Home building work contract from $7,500 to $500,000",
    summary:
      "A fixed-price home building work contract from $7,500 to $500,000 must be in writing, dated, and signed. The builder must give the Notice for the homeowner before signing. The deposit before work starts cannot exceed 6.5 percent.",
    officialUrl: "https://www.wa.gov.au/organisation/building-and-energy/building-or-renovating-your-home",
    officialContractUrl: "https://www.wa.gov.au/government/publications/home-building-contracts-act-fact-sheet",
    coolingOff: null,
    needsStageSchedule: true,
  },
  {
    jurisdiction: "South Australia",
    authority: "Consumer and Business Services",
    requirement: "required",
    contractName: "Domestic building contract of $20,000 or more",
    summary:
      "Domestic building work of $20,000 or more needs a written contract with the contractor’s business name and licence number, signed by both parties. The deposit is limited to 5 percent. Form 1, your building contract rights and obligations, must be given with the signed contract.",
    officialUrl: "https://www.sa.gov.au/topics/business-and-trade/building-industry/planning-professionals/builder-responsibilities",
    officialContractUrl: "https://www.cbs.sa.gov.au/documents/Building,-extending-and-renovating-a-home.pdf",
    coolingOff: null,
    needsStageSchedule: false,
  },
  {
    jurisdiction: "Tasmania",
    authority: "Consumer, Building and Occupational Services",
    requirement: "required",
    contractName: "Residential building work contract of $20,000 or more",
    summary:
      "Residential building work of $20,000 or more needs a written contract with the parties, licence number, scope, price, completion date, and statutory warranties. The Residential Building Consumer Guide must be given, and there is a 5 business day cooling-off period.",
    officialUrl: "https://www.cbos.tas.gov.au/topics/housing/building-renovating/consumer-building-information",
    officialContractUrl: "https://cbos.tas.gov.au/topics/products-services/problems/resolving-a-building-dispute/what-to-do-when-you-have-a-building-dispute",
    coolingOff: "5 business days",
    needsStageSchedule: false,
  },
  {
    jurisdiction: "Australian Capital Territory",
    authority: "Access Canberra",
    requirement: "recommended",
    contractName: "Written residential building contract",
    summary:
      "ACT law does not set a dollar threshold that forces a written residential building contract. Access Canberra still recommends a written contract with the parties, licence, scope, price, dates, and payment schedule. Residential building work of $12,000 or more can still attract statutory warranties and insurance rules.",
    officialUrl: "https://www.planning.act.gov.au/__data/assets/pdf_file/0005/2324075/Attachment-A-Building-Contracts-Factsheet-1-access.pdf",
    officialContractUrl: "https://www.planning.act.gov.au/__data/assets/pdf_file/0005/2324075/Attachment-A-Building-Contracts-Factsheet-1-access.pdf",
    coolingOff: null,
    needsStageSchedule: true,
  },
  {
    jurisdiction: "Northern Territory",
    authority: "NT Government building regulators",
    requirement: "required",
    contractName: "Residential building contract for prescribed work over $25,000",
    summary:
      "Prescribed residential building work worth more than $25,000 needs a contract before work starts. The contract must include the contractor details, scope, price, progress payment schedule, dispute resolution, and consumer guarantees.",
    officialUrl:
      "https://nt.gov.au/property/building/build-or-renovate-your-home/building-and-renovating-a-home/signing-a-residential-building-contract",
    officialContractUrl:
      "https://nt.gov.au/property/building/build-or-renovate-your-home/building-and-renovating-a-home/what-is-prescribed-residential-building-work",
    coolingOff: null,
    needsStageSchedule: true,
  },
  {
    jurisdiction: "New Zealand",
    authority: "Building Performance, Ministry of Business, Innovation and Employment",
    requirement: "required",
    contractName: "Written residential building contract of $30,000 or more",
    summary:
      "Residential building work costing $30,000 or more including GST needs a written contract. Before signing, the contractor must give a disclosure statement and the consumer protection checklist.",
    officialUrl: "https://www.building.govt.nz/projects-and-consents/why-contracts-are-valuable",
    officialContractUrl:
      "https://www.business.govt.nz/browse-our-resource-library/rules-and-regulations/residential-building-disclosure-statements-and-checklists",
    coolingOff: null,
    needsStageSchedule: false,
  },
];

export type JobContractInput = {
  trade: string;
  amount?: number | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  country?: string | null;
  region?: string | null;
  propertyKind?: string | null;
};

function jobAmount(input: JobContractInput): number {
  return Math.max(input.amount ?? 0, input.budgetMax ?? 0, input.budgetMin ?? 0);
}

function australianState(region?: string | null): AustralianStateCode | null {
  return marketForRegion(region ?? "")?.state ?? null;
}

function ruleFor(jurisdiction: string): BuildingContractRule {
  const rule = BUILDING_CONTRACT_RULES.find((item) => item.jurisdiction === jurisdiction);
  if (!rule) {
    return {
      jurisdiction: jurisdiction || "This location",
      authority: "the local building regulator",
      requirement: "recommended",
      contractName: "Written work contract",
      summary:
        "A written contract is recommended for building work. Check the local regulator for any contract that the law requires once the job passes a set amount.",
      officialUrl: "/building-contracts",
      officialContractUrl: "/building-contracts",
      coolingOff: null,
      needsStageSchedule: false,
    };
  }
  return rule;
}

export function buildingContractForJob(input: JobContractInput): BuildingContractRule {
  const amount = jobAmount(input);
  const country = (input.country || marketForRegion(input.region ?? "")?.country || "").trim();
  const commercial = input.propertyKind === "commercial";
  const buildingTrade = BUILDING_TRADES.has(input.trade);

  if (commercial || !buildingTrade) {
    return {
      ...ruleFor(country === "New Zealand" ? "New Zealand" : "This location"),
      requirement: "recommended",
      contractName: "Written work contract",
      summary: commercial
        ? "Commercial jobs are outside the residential building contract thresholds. A written contract is still recommended, including any stage payment schedule."
        : "A written contract is recommended. Residential building contract thresholds apply to building and trade work on a home.",
      needsStageSchedule: amount >= 20000,
    };
  }

  if (country === "New Zealand") {
    const rule = ruleFor("New Zealand");
    return { ...rule, requirement: amount >= 30000 ? "required" : "recommended" };
  }

  if (country && country !== "Australia") {
    return ruleFor(country);
  }

  const state = australianState(input.region);
  if (!state) {
    return {
      ...ruleFor("Australia"),
      jurisdiction: "Australia",
      summary:
        "Australian residential building contract thresholds depend on the state or territory. Open the building contracts page for the local rule, and use a written contract when the job is over the local amount.",
    };
  }

  switch (state) {
    case "NSW": {
      const rule = ruleFor("New South Wales");
      if (amount > 20000) {
        return {
          ...rule,
          contractName: "Fair Trading home building contract for work over $20,000",
          officialContractUrl: FAIR_TRADING_CONTRACTS.largeJobs,
          summary:
            "This NSW residential job is over $20,000. Use the Fair Trading home building contract for work over $20,000. It sets out the contract price, progress payment schedule, statutory warranties, 5 business day cooling-off period, and Home Building Compensation certificate.",
          needsStageSchedule: true,
        };
      }
      if (amount > 5000) {
        return {
          ...rule,
          contractName: "Fair Trading home building contract for work over $5,000 and up to $20,000",
          officialContractUrl: FAIR_TRADING_CONTRACTS.smallJobs,
          summary:
            "This NSW residential job is over $5,000. Use the Fair Trading home building contract for work over $5,000 and up to $20,000. It names the parties, contractor licence number, description of work, plans or specifications, and the contract price if known.",
          needsStageSchedule: false,
          coolingOff: null,
        };
      }
      return { ...rule, requirement: "recommended", contractName: "Written agreement recommended" };
    }
    case "VIC": {
      const rule = ruleFor("Victoria");
      if (VIC_SINGLE_TRADES.has(input.trade)) {
        return {
          ...rule,
          requirement: "recommended",
          contractName: "Written contract recommended",
          summary:
            "Victoria does not require a major domestic building contract for a job that is only electrical, plumbing, or painting. A written contract is still recommended.",
        };
      }
      return { ...rule, requirement: amount > 10000 ? "required" : "recommended" };
    }
    case "QLD": {
      const rule = ruleFor("Queensland");
      if (amount >= 20000) {
        return {
          ...rule,
          contractName: "Level 2 domestic building contract",
          summary:
            "This Queensland residential job is $20,000 or more. QBCC requires a Level 2 contract, and the Consumer Building Guide must be given before the owner signs.",
        };
      }
      if (amount > 3300) {
        return {
          ...rule,
          contractName: "Level 1 domestic building contract",
          summary:
            "This Queensland residential job is over $3,300. QBCC requires a Level 1 written contract with the parties, licence number, scope, price, completion date, and cooling-off notice.",
        };
      }
      return { ...rule, requirement: "recommended", contractName: "Written agreement recommended" };
    }
    case "WA": {
      const rule = ruleFor("Western Australia");
      return {
        ...rule,
        requirement: amount >= 7500 && amount <= 500000 ? "required" : "recommended",
      };
    }
    case "SA": {
      const rule = ruleFor("South Australia");
      return { ...rule, requirement: amount >= 20000 ? "required" : "recommended" };
    }
    case "TAS": {
      const rule = ruleFor("Tasmania");
      return { ...rule, requirement: amount >= 20000 ? "required" : "recommended" };
    }
    case "ACT":
      return ruleFor("Australian Capital Territory");
    case "NT": {
      const rule = ruleFor("Northern Territory");
      const prescribed = input.trade === "building" || input.trade === "carpentry";
      return {
        ...rule,
        requirement: prescribed && amount > 25000 ? "required" : "recommended",
        summary: prescribed
          ? rule.summary
          : "Northern Territory contract rules apply to prescribed residential building work over $25,000. A written contract is still recommended for other trade work.",
      };
    }
    default: {
      const exhaustive: never = state;
      return exhaustive;
    }
  }
}

export function jobNeedsBuildingContract(input: JobContractInput): boolean {
  return buildingContractForJob(input).requirement === "required";
}
