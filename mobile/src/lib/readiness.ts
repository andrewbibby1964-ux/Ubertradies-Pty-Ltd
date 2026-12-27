export const READINESS_STORAGE_KEY = "ut_readiness_checklist";

export type ReadinessCheck = {
  id: string;
  title: string;
  prompt: string;
};

export const READINESS_CHECKS: readonly ReadinessCheck[] = [
  {
    id: "purpose",
    title: "Purpose",
    prompt: "I know the exact role, task, purpose and whether this is a public job post or private review.",
  },
  {
    id: "location",
    title: "Location",
    prompt: "I have separated where I live from where the work takes place and identified the relevant jurisdiction.",
  },
  {
    id: "scope",
    title: "Scope",
    prompt: "I can describe the exact work required or performed and distinguish verified capability from what is out of scope.",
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
    prompt: "I will not send identity documents, passwords, bank details or credential scans through ordinary email or social media.",
  },
  {
    id: "final-check",
    title: "Final check",
    prompt: "I will stop if anyone promises guaranteed approval, asks for a password, or pressures me to hide a restriction.",
  },
];

export function emptyReadinessState(): Record<string, boolean> {
  return Object.fromEntries(READINESS_CHECKS.map((check) => [check.id, false]));
}

export function completedReadinessCount(state: Record<string, boolean>): number {
  return READINESS_CHECKS.filter((check) => state[check.id]).length;
}
