/**
 * Australia pilot guardrails for the preview branch.
 *
 * This branch is intentionally narrower than the production/global roadmap:
 * it is a preparation and discovery preview for three NSW regions only.
 */
export const AUSTRALIA_PILOT = {
  enabled: true,
  country: "Australia",
  state: "NSW",
  regions: ["Sydney", "Newcastle", "Central Coast"],
  currency: "AUD",
  deliveryModes: ["onsite", "remote", "hybrid"],
  phase: "preview",
  liveTransactions: false,
  payments: false,
  payouts: false,
  providerVerification: false,
  documentUploads: false,
  automatedMatching: false,
  bookings: false,
} as const;

export type AustraliaPilotRegion = (typeof AUSTRALIA_PILOT.regions)[number];

export function isAustraliaPilotRegion(value: string): value is AustraliaPilotRegion {
  return (AUSTRALIA_PILOT.regions as readonly string[]).includes(value.trim());
}

export const AUSTRALIA_PILOT_NOTICE =
  "Australia-first preview for Sydney, Newcastle and the Central Coast. Accounts and draft requests may be prepared with synthetic test data; listings, matching, bookings, payments, payouts, provider verification and document uploads are not live in this preview.";
