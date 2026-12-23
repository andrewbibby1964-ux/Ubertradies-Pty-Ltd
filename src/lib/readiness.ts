export const READINESS_STORAGE_KEY = "ut_readiness_snapshot";

export type ReadinessCheck = {
  id: string;
  title: string;
  prompt: string;
};

export const READINESS_CHECKS: readonly ReadinessCheck[] = [
  {
    id: "purpose",
    title: "Purpose",
    prompt: "I know the exact role, task, purpose and whether this is a public profile or private review.",
  },
  {
    id: "location",
    title: "Location",
    prompt: "I have separated where I live from where I intend to work and identified the relevant jurisdiction.",
  },
  {
    id: "scope",
    title: "Scope",
    prompt: "I can describe the work I actually perform and distinguish current capability from what I want to learn.",
  },
  {
    id: "evidence",
    title: "Evidence",
    prompt:
      "I can name the evidence type, issuing body, scope, dates and current status without treating training as a licence.",
  },
  {
    id: "official-source",
    title: "Official source",
    prompt: "I know the regulator, issuing organisation or official register that makes the relevant decision.",
  },
  {
    id: "readability",
    title: "Readability",
    prompt: "I understand that any later secure workflow will require complete, readable and unaltered files.",
  },
  {
    id: "privacy",
    title: "Privacy",
    prompt:
      "I will not send identity documents, passwords, bank details or credential scans through ordinary email or social media.",
  },
  {
    id: "final-check",
    title: "Final check",
    prompt: "I will stop if anyone promises guaranteed approval, asks for a password, or pressures me to hide a restriction.",
  },
] as const;

export type ReadinessPillar = {
  id: string;
  title: string;
  summary: string;
  trades: readonly string[];
};

export const READINESS_PILLARS: readonly ReadinessPillar[] = [
  {
    id: "construction",
    title: "Construction, trades & home services",
    summary: "Builders, electricians, plumbers, landscapers, HVAC, maintenance",
    trades: [
      "electrical",
      "plumbing",
      "carpentry",
      "hvac",
      "building",
      "roofing",
      "painting",
      "solar",
      "landscaping-pools",
      "mechanics",
      "welding",
    ],
  },
  {
    id: "engineering",
    title: "Engineering, architecture & design",
    summary: "Engineers, architects, building designers, surveyors, drafting",
    trades: ["engineering", "architecture-design", "surveying", "civil"],
  },
  {
    id: "technology",
    title: "Technology, cyber & computer repairs",
    summary: "Computer repairers, IT support, software, networks, security",
    trades: ["it-technology"],
  },
  {
    id: "logistics",
    title: "Labour, logistics & operations",
    summary: "Labourers, warehouse workers, drivers, plant, site operations",
    trades: ["general-labour", "transport-logistics", "civil"],
  },
  {
    id: "apprenticeships",
    title: "Apprentices, trainees & entry pathways",
    summary: "Supervised practice, traineeships and career transitions",
    trades: ["apprentices", "trade-education", "workplace-training", "other-training"],
  },
  {
    id: "business",
    title: "Business & professional services",
    summary: "Accountants, lawyers, solicitors, consulting and compliance",
    trades: [
      "legal-services",
      "accounting",
      "consulting",
      "insurance-broking",
      "insurer",
      "money-broking",
      "lending",
      "financial-services",
    ],
  },
  {
    id: "health",
    title: "Health, care & education",
    summary: "Nurses, nurse educators, doctors, teachers, trainers and care roles",
    trades: [
      "nursing",
      "medicine",
      "allied-health",
      "care-support",
      "ndis-support",
      "ndis-coordination",
      "ndis-plan-management",
      "ndis-allied-health",
      "teaching",
      "tutoring",
      "nurse-education",
      "english-teaching",
    ],
  },
  {
    id: "creative",
    title: "Creative, media & administration",
    summary: "Designers, writers, photographers and administrators",
    trades: ["creative-media"],
  },
  {
    id: "hospitality",
    title: "Hospitality, retail & personal services",
    summary: "Hospitality, retail, cleaning, beauty and event services",
    trades: ["hospitality", "cleaning", "other-skill", "other-business"],
  },
] as const;

export const CLARITY_CARDS = [
  {
    title: "Check the work",
    body: "Define the task, limits, equipment, site conditions, supervision, emergency plan and who controls the work.",
  },
  {
    title: "Check the place",
    body: "Separate country, region, state, province and municipality. In Australia, check the state or territory regulator. In New Zealand, check the relevant body such as LBP, EWRB, PGDB, or WorkSafe New Zealand.",
  },
  {
    title: "Check the evidence",
    body: "Evidence can be self-declared, submitted, reviewed, expired or rejected. A platform label is not a licence or guarantee.",
  },
  {
    title: "Escalate early",
    body: "Stop if someone promises guaranteed approval, requests a password, or asks for sensitive documents through social media.",
  },
] as const;

export function emptyReadinessState(): Record<string, boolean> {
  return Object.fromEntries(READINESS_CHECKS.map((check) => [check.id, false]));
}

export function completedReadinessCount(state: Record<string, boolean>): number {
  return READINESS_CHECKS.filter((check) => state[check.id]).length;
}
