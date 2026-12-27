export const READINESS_STORAGE_KEY = "ut_readiness_snapshot";
export const READINESS_LOCAL_STORAGE_KEY = "ut_readiness_checklist";

export type ReadinessCheck = {
  id: string;
  title: string;
  prompt: string;
};

export const READINESS_CHECKS: readonly ReadinessCheck[] = [
  {
    id: "purpose",
    title: "Purpose",
    prompt:
      "I know the exact role, task, purpose and whether this is a public job post or private review.",
  },
  {
    id: "location",
    title: "Location",
    prompt:
      "I have separated where I live from where the work takes place and identified the relevant jurisdiction.",
  },
  {
    id: "scope",
    title: "Scope",
    prompt:
      "I can describe the exact work required or performed and distinguish verified capability from what is out of scope.",
  },
  {
    id: "evidence",
    title: "Evidence",
    prompt:
      "I know the licence, insurance, or credential type, issuing body, scope, dates and current status without treating training as a licence.",
  },
  {
    id: "official-source",
    title: "Official source",
    prompt: "I know the regulator, issuing organisation or official register that makes the relevant decision.",
  },
  {
    id: "readability",
    title: "Readability",
    prompt: "I will keep any documents complete, readable and unaltered when verification is needed.",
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
    body: "Separate country, region, state, province and municipality. Check which regulator or professional body makes the decision.",
  },
  {
    title: "Check the evidence",
    body: "Remember that evidence can be self-declared, submitted, reviewed, expired or rejected. A platform label is not a licence or guarantee.",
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

export function readinessProgressLabel(state: Record<string, boolean>): string {
  return `${completedReadinessCount(state)}/${READINESS_CHECKS.length}`;
}

export function parseReadinessState(raw: string | null | undefined): Record<string, boolean> {
  const next = emptyReadinessState();
  if (!raw) return next;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return next;
    for (const check of READINESS_CHECKS) {
      next[check.id] = parsed[check.id] === true;
    }
    return next;
  } catch {
    return next;
  }
}

export function serializeReadinessState(state: Record<string, boolean>): string {
  const next = emptyReadinessState();
  for (const check of READINESS_CHECKS) {
    next[check.id] = state[check.id] === true;
  }
  return JSON.stringify(next);
}

export function toggleReadinessCheck(
  state: Record<string, boolean>,
  id: string,
  checked: boolean,
): Record<string, boolean> {
  if (!READINESS_CHECKS.some((check) => check.id === id)) return { ...state };
  return { ...state, [id]: checked };
}

export function completeAllReadinessChecks(): Record<string, boolean> {
  return Object.fromEntries(READINESS_CHECKS.map((check) => [check.id, true]));
}
