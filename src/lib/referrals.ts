export const REFERRAL_COMMISSION_NOTICE =
  "Uber Tradies does not take a commission on the job. If a client or contractor takes insurance or finance through a broker, insurer, or finance company registered on the site, Uber Tradies may receive a commission from that insurance company or finance company.";

export const INSURANCE_REFERRAL_NOTICE =
  "Clients and contractors can get public liability insurance, HBCF cover, and other insurance through an independent broker or insurer registered on Uber Tradies. Uber Tradies does not issue the policy.";

export const FINANCE_REFERRAL_NOTICE =
  "Clients and contractors can ask a finance broker or lender registered on Uber Tradies about finance for home improvements or other lawful work. Uber Tradies does not lend the money.";

export type ReferralKind = "public_liability" | "hbcf" | "insurance" | "finance";
export type ReferralSide = "client" | "contractor";

export function isReferralKind(value: unknown): value is ReferralKind {
  return value === "public_liability" || value === "hbcf" || value === "insurance" || value === "finance";
}

export function isReferralSide(value: unknown): value is ReferralSide {
  return value === "client" || value === "contractor";
}

export function referralKindLabel(kind: ReferralKind): string {
  switch (kind) {
    case "public_liability":
      return "Public liability insurance";
    case "hbcf":
      return "HBCF insurance";
    case "insurance":
      return "Other insurance";
    case "finance":
      return "Finance";
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}
