export const OPERATOR = {
  legalName: "UBERTRADIES PTY LTD",
  abn: "72 702 459 256",
  acn: "702 459 256",
  brand: "Uber Tradies",
} as const;

export const SEPARATE_RECORDS = [
  {
    name: "Uber Tradies / Andrew James Bibby",
    kind: "sole trader",
    abn: "81 849 194 804",
  },
  {
    name: "Structural Landscaping & Swimming Pool Builders Pty Ltd",
    kind: "company",
    abn: "59 633 765 992",
  },
] as const;

export const ENTITY_BOUNDARY =
  "UBERTRADIES PTY LTD (ABN 72 702 459 256, ACN 702 459 256) is the corporate operator named for this marketplace. It is a separate record from the sole-trader business Uber Tradies / Andrew James Bibby (ABN 81 849 194 804) and from Structural Landscaping & Swimming Pool Builders Pty Ltd (ABN 59 633 765 992). Those names and ABNs are not the marketplace operator, contracting party, privacy contact, invoicing entity, or payment recipient for this app.";

export const PRELAUNCH_HOLD =
  "Private trading workflow for UBERTRADIES PTY LTD. Browse the NSW launch area, wider Australia, and the global catalogue. Non-sample Australian bookings can be paid with Stripe once the Stripe keys are connected. Sample jobs are never charged. International checkout stays held. Tradie payouts stay held. Terms and Privacy remain drafts pending formal legal review. The public internet listing stays closed.";

export const SAMPLE_DATA_NOTICE =
  "Seeded listings, quotes, and jobs are synthetic sample data for internal private/team testing. They are not real providers, customers, or live marketplace activity.";

export const PATHWAY_DISCLAIMER =
  "Information only — not legal, licensing, insurance, or financial advice; external links are not endorsements and do not guarantee Sydney/NSW availability or eligibility.";

export const DRAFT_LEGAL_FLAG = "Draft — pending formal legal review";
