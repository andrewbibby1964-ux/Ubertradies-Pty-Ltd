export const OPERATOR = {
  legalName: "UBERTRADIES PTY LTD",
  abn: "72 702 459 256",
  acn: "702 459 256",
  brand: "Ubertradies",
  contactEmail: "enquiries@ubertradies.org",
  phone: "+61 420 112 731",
  phoneTel: "+61420112731",
  emails: {
    enquiries: "enquiries@ubertradies.org",
    help: "help@ubertradies.org",
    support: "support@ubertradies.org",
    operations: "operations@ubertradies.org",
    admin: "admin@ubertradies.org",
    owner: "andybibby@ubertradies.org",
  },
  abrUrl: "https://abr.business.gov.au/ABN/View?abn=72702459256",
} as const;

export const SECRETARY = {
  name: "Dennis",
  shortName: "Q",
  alias: "Cue",
  displayName: "Dennis Cue",
  phone: "+61 420 112 731",
  phoneTel: "+61420112731",
} as const;

export type SecretaryVoice = "her" | "him";

export function secretaryPronoun(voice: SecretaryVoice): { subject: string; object: string; possessive: string } {
  if (voice === "him") return { subject: "he", object: "him", possessive: "his" };
  return { subject: "she", object: "her", possessive: "her" };
}

export const ENTITY_BOUNDARY =
  "UBERTRADIES PTY LTD (ABN 72 702 459 256, ACN 702 459 256) operates the Ubertradies marketplace. It is the privacy contact and the payment recipient for platform fees and credits. It is not a party to any work contract, and it does not collect or hold job or service payments.";

export const LIVE_MARKETPLACE_NOTICE =
  "Ubertradies is the local and international marketplace for trades, labour, training and professional services, now in worldwide live trading. Local work is listed in every city and region, and international or cross-border jobs can be posted from any country. Anyone in any country can post a job or service request, and providers in any other country can view and quote. Remote, cross-border, and international work can be listed with country, city or region, time zone, and currency. Platform credits and fees are paid to UBERTRADIES PTY LTD through Stripe Checkout in any currency supported by Stripe, converted from AUD using daily exchange rates. Job and service settlements happen directly between the parties. The Credits page shows whether Checkout is connected. Public listings show real registered providers and real posted jobs only.";

export const WORLDWIDE_LISTING_MODELS_NOTICE =
  "These listing models apply in every region worldwide, including Australia. Tradies, tradesmen, and builders use job leads. Professional listings and other providers use a directory, and clients send an enquiry. Providers can advertise, pay per lead, or buy a credit pack. Up to 3 businesses can respond unless the client asks for more.";

export const OFF_PLATFORM_SETTLEMENT_NOTICE =
  "Ubertradies does not collect or hold full job or service payments, does not hold provider payouts, and is not a party to any work contract. Customers, tradies, professionals, educators, institutions, corporations, and government organisations agree on scope, invoicing, and payment directly between themselves.";

export const SAMPLE_DATA_NOTICE =
  "Public Ubertradies listings and open jobs show real registered providers and real posted work only.";

export const MARKETPLACE_DISCLAIMER =
  "Ubertradies is a marketplace platform. It does not perform the work, employ providers, provide medical care or NDIS supports, issue insurance, or lend money. It can direct clients and contractors to independent insurance brokers, insurers, finance brokers, and lenders registered on the site. Ubertradies may receive a commission from those finance and insurance companies. It does not take a commission on the job. Providers self-declare credentials and remain responsible for holding the licences, registrations, worker screening, and insurance required for their lawful work in the job location. Clients and government buyers must independently verify licences, registrations, insurance, and local regulatory compliance before engaging. Listings are not medical, legal, insurance, credit, NDIS, or financial advice.";

export const PATHWAY_DISCLAIMER =
  "Information only — not legal, licensing, insurance, or financial advice; external links are not endorsements and do not guarantee availability or eligibility in the job location.";

export const READINESS_PRIVACY_NOTE =
  "This checklist stays in this browser only. Nothing is sent to Ubertradies, no public document uploads are collected, and completing it does not guarantee licensing, approval, employment, or insurance.";

export const LICENSING_CAVEAT =
  "Licensing, registration, and worker screening stay with the responsible authority in the job location. In Australia that includes the relevant state or territory trade, building, health, legal, and financial regulators. In New Zealand that includes Licensed Building Practitioners, the Electrical Workers Registration Board, the Plumbers, Gasfitters and Drainlayers Board, and WorkSafe New Zealand. In the United Kingdom that includes Gas Safe Register, GOV.UK competent person schemes, the Health and Safety Executive, and CSCS where the site or work requires it. In every other country, check the official register for that jurisdiction before work starts. Ubertradies does not claim automatic government licence, medical, legal, or credential verification and is not a regulator, insurer, employer, or licensing authority. Providers self-declare credentials. Clients and government buyers must independently verify licences, registrations, insurance, and local regulatory compliance.";

export const TRUST_READINESS_NOTICE =
  "UBERTRADIES PTY LTD operates Ubertradies with HTTPS, security headers, session sign-in, a Postgres credit ledger, and Stripe Checkout for platform credit packs. The platform is ready for government and institutional buyers to discover providers and post tenders, but it does not replace each agency's own procurement, probity, insurance, and credential checks.";

export const LEGAL_EFFECTIVE_DATE = "25 December 2026";
export const PRIVACY_EFFECTIVE_DATE = "25 December 2026";
