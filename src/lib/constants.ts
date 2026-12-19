export const TRADES = [
  { slug: "electrical", name: "Electrical", blurb: "Switchboards, lighting, EV chargers, fault finding." },
  { slug: "plumbing", name: "Plumbing", blurb: "Leaks, hot water, drainage, bathroom fit-offs." },
  { slug: "carpentry", name: "Carpentry", blurb: "Decks, framing, doors, custom joinery." },
  { slug: "landscaping-pools", name: "Landscaping & Pools", blurb: "Retaining walls, pools, outdoor structures." },
  { slug: "building", name: "Building & Construction", blurb: "Renovations, extensions, project coordination." },
  { slug: "roofing", name: "Roofing", blurb: "Repairs, restorations, gutters, leak tracing." },
  { slug: "painting", name: "Painting", blurb: "Interior, exterior, heritage and commercial finishes." },
  { slug: "hvac", name: "HVAC", blurb: "Split systems, ducted air, servicing and replacement." },
  { slug: "solar", name: "Solar & Energy", blurb: "Solar PV, batteries, switchboard upgrades." },
  { slug: "civil", name: "Civil & Earthworks", blurb: "Excavation, drainage, site cuts, driveways." },
] as const;

export type CurrencyCode = "AUD" | "NZD" | "GBP" | "SGD" | "AED";
export type MarketPhase = "launch" | "australia" | "global";

export type Market = {
  region: string;
  country: string;
  currency: CurrencyCode;
  locale: string;
  timezone: string;
  phase: MarketPhase;
  blurb: string;
};

export const MARKETS: readonly Market[] = [
  {
    region: "Sydney",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Sydney",
    phase: "launch",
    blurb: "Primary live marketplace area for job requests, quotes, and bookings.",
  },
  {
    region: "Central Coast",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Sydney",
    phase: "launch",
    blurb: "NSW coastal launch area covering Gosford, Terrigal, and Wyong samples.",
  },
  {
    region: "Newcastle",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Sydney",
    phase: "launch",
    blurb: "Hunter launch area covering Newcastle and Lake Macquarie samples.",
  },
  {
    region: "Wider NSW",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Sydney",
    phase: "launch",
    blurb: "NSW coverage beyond the three primary cities, including Illawarra samples.",
  },
  {
    region: "Melbourne",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Melbourne",
    phase: "australia",
    blurb: "Wider Australia market for live Australian job requests.",
  },
  {
    region: "Brisbane",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Brisbane",
    phase: "australia",
    blurb: "Wider Australia market for live Australian job requests.",
  },
  {
    region: "Perth",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Perth",
    phase: "australia",
    blurb: "Wider Australia market for live Australian job requests.",
  },
  {
    region: "Adelaide",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Adelaide",
    phase: "australia",
    blurb: "Wider Australia market for live Australian job requests.",
  },
  {
    region: "Auckland",
    country: "New Zealand",
    currency: "NZD",
    locale: "en-NZ",
    timezone: "Pacific/Auckland",
    phase: "global",
    blurb: "Global sample catalogue market. Cross-border live pathways stay deferred.",
  },
  {
    region: "Wellington",
    country: "New Zealand",
    currency: "NZD",
    locale: "en-NZ",
    timezone: "Pacific/Auckland",
    phase: "global",
    blurb: "Global sample catalogue market. Cross-border live pathways stay deferred.",
  },
  {
    region: "London",
    country: "United Kingdom",
    currency: "GBP",
    locale: "en-GB",
    timezone: "Europe/London",
    phase: "global",
    blurb: "Global sample catalogue market. Cross-border live pathways stay deferred.",
  },
  {
    region: "Manchester",
    country: "United Kingdom",
    currency: "GBP",
    locale: "en-GB",
    timezone: "Europe/London",
    phase: "global",
    blurb: "Global sample catalogue market. Cross-border live pathways stay deferred.",
  },
  {
    region: "Singapore",
    country: "Singapore",
    currency: "SGD",
    locale: "en-SG",
    timezone: "Asia/Singapore",
    phase: "global",
    blurb: "Global sample catalogue market. Cross-border live pathways stay deferred.",
  },
  {
    region: "Dubai",
    country: "United Arab Emirates",
    currency: "AED",
    locale: "en-AE",
    timezone: "Asia/Dubai",
    phase: "global",
    blurb: "Global sample catalogue market. Cross-border live pathways stay deferred.",
  },
] as const;

export const REGIONS = MARKETS.map((market) => market.region);

export const AU_LAUNCH_REGIONS = MARKETS.filter((market) => market.phase === "launch").map((market) => market.region);

export const WIDER_AUSTRALIA_REGIONS = MARKETS.filter((market) => market.phase === "australia").map(
  (market) => market.region,
);

export const INTERNATIONAL_REGIONS = MARKETS.filter((market) => market.phase === "global").map((market) => market.region);

export const AUSTRALIAN_REGIONS = [...AU_LAUNCH_REGIONS, ...WIDER_AUSTRALIA_REGIONS] as const;

export const ACTIVE_REGIONS = AUSTRALIAN_REGIONS;

/** @deprecated Use INTERNATIONAL_REGIONS. Kept so older copy and filters still resolve. */
export const DEFERRED_REGIONS = INTERNATIONAL_REGIONS;

export const VERIFICATION_STATUSES = [
  "Unverified",
  "Documents Submitted",
  "Under Review",
  "Compliance Checked",
] as const;

export const JOB_STATUSES = ["Open", "Quoted", "Booked", "In Progress", "Completed"] as const;

export const AVAILABILITY = [
  { value: "available", label: "Available" },
  { value: "limited", label: "Limited" },
  { value: "booked", label: "Booked out" },
] as const;

export const URGENCY = [
  { value: "flexible", label: "Flexible" },
  { value: "this_week", label: "This week" },
  { value: "urgent", label: "Urgent" },
] as const;

export type TradeSlug = (typeof TRADES)[number]["slug"];
export type Region = (typeof MARKETS)[number]["region"];
export type Role = "customer" | "tradie" | "admin";
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];
export type JobStatus = (typeof JOB_STATUSES)[number];

export function tradeName(slug: string): string {
  return TRADES.find((t) => t.slug === slug)?.name ?? slug;
}

export function isTradeSlug(value: string): value is TradeSlug {
  return TRADES.some((t) => t.slug === value);
}

export function marketForRegion(region: string): Market | undefined {
  return MARKETS.find((market) => market.region === region);
}

export function isRegion(value: string): boolean {
  return MARKETS.some((market) => market.region === value);
}

export function isInternationalRegion(value: string): boolean {
  return INTERNATIONAL_REGIONS.includes(value);
}

export function isDeferredRegion(value: string): boolean {
  return isInternationalRegion(value);
}

export function isAustralianRegion(value: string): boolean {
  return (AUSTRALIAN_REGIONS as readonly string[]).includes(value);
}

export function isActiveRegion(value: string): boolean {
  return isAustralianRegion(value);
}

export function currencyForRegion(region: string | null | undefined): CurrencyCode {
  return marketForRegion(region ?? "")?.currency ?? "AUD";
}

export function localeForRegion(region: string | null | undefined): string {
  return marketForRegion(region ?? "")?.locale ?? "en-AU";
}

export function phaseLabel(phase: MarketPhase): string {
  if (phase === "launch") return "NSW launch";
  if (phase === "australia") return "Wider Australia";
  return "Global catalogue";
}
