import {
  MARKETPLACE_COUNTRIES,
  currencyForCountry,
  isSpecialLocation,
  isSupportedCountry,
  localeForCountry,
  normalizeCountry,
  timezoneForCountry,
} from "./geo";

export const CATEGORY_GROUPS = [
  { id: "trade", label: "Trades and construction" },
  { id: "labour", label: "Labourers and apprentices" },
  { id: "training", label: "Educators, trainers, and RTOs" },
  { id: "health", label: "Health and care" },
  { id: "ndis", label: "NDIS and disability support" },
  { id: "engineering", label: "Engineering and design" },
  { id: "professional", label: "Licensed professionals and specialists" },
  { id: "finance", label: "Insurance, broking, and lending" },
  { id: "business", label: "Business and other skills" },
] as const;

export type CategoryGroup = (typeof CATEGORY_GROUPS)[number]["id"];

export const TRADES = [
  { slug: "electrical", name: "Electrical", blurb: "Switchboards, lighting, EV chargers, fault finding.", group: "trade" },
  { slug: "plumbing", name: "Plumbing", blurb: "Leaks, hot water, drainage, bathroom fit-offs.", group: "trade" },
  { slug: "carpentry", name: "Carpentry", blurb: "Decks, framing, doors, custom joinery.", group: "trade" },
  { slug: "landscaping-pools", name: "Landscaping & Pools", blurb: "Retaining walls, pools, outdoor structures.", group: "trade" },
  { slug: "building", name: "Building & Construction", blurb: "Renovations, extensions, project coordination.", group: "trade" },
  { slug: "roofing", name: "Roofing", blurb: "Repairs, restorations, gutters, leak tracing.", group: "trade" },
  { slug: "painting", name: "Painting", blurb: "Interior, exterior, heritage and commercial finishes.", group: "trade" },
  { slug: "hvac", name: "HVAC", blurb: "Split systems, ducted air, servicing and replacement.", group: "trade" },
  { slug: "solar", name: "Solar & Energy", blurb: "Solar PV, batteries, switchboard upgrades.", group: "trade" },
  { slug: "civil", name: "Civil & Earthworks", blurb: "Excavation, drainage, site cuts, driveways.", group: "trade" },
  { slug: "mechanics", name: "Mechanics", blurb: "Vehicle, plant, and equipment servicing and repair.", group: "trade" },
  { slug: "welding", name: "Welding & Fabrication", blurb: "Structural welding, metal fabrication, and site repairs.", group: "trade" },
  {
    slug: "general-labour",
    name: "General Labourers",
    blurb: "General labour, site hands, and trade assistants for lawful site work.",
    group: "labour",
  },
  {
    slug: "apprentices",
    name: "Apprentices & Trainees",
    blurb: "Apprentices, trainees, and people seeking supervised trade experience.",
    group: "labour",
  },
  {
    slug: "nurse-education",
    name: "Nurse & Health Education",
    blurb: "Nurse educators, clinical trainers, and health-skills teaching.",
    group: "training",
  },
  {
    slug: "trade-education",
    name: "Trade & Vocational Training",
    blurb: "Trade teachers, apprenticeships support, and vocational trainers.",
    group: "training",
  },
  {
    slug: "teaching",
    name: "Teaching",
    blurb: "Classroom teachers, relief teaching, and subject teaching.",
    group: "training",
  },
  {
    slug: "english-teaching",
    name: "English Language Teaching",
    blurb: "English teachers for migrants, international students, and workplace English.",
    group: "training",
  },
  {
    slug: "tutoring",
    name: "Tutoring",
    blurb: "School tutoring, exam preparation, and one-to-one academic support.",
    group: "training",
  },
  {
    slug: "workplace-training",
    name: "Workplace & Safety Training",
    blurb: "Workplace trainers, first aid, WHS, and professional short courses.",
    group: "training",
  },
  {
    slug: "other-training",
    name: "Other Training & Education",
    blurb: "Other trainers, coaches, and educators listing their teaching work.",
    group: "training",
  },
  {
    slug: "nursing",
    name: "Nursing",
    blurb: "Registered nurses, enrolled nurses, and nursing care providers.",
    group: "health",
  },
  {
    slug: "medicine",
    name: "Medicine & Doctors",
    blurb: "Doctors and medical practitioners listing lawful clinical services.",
    group: "health",
  },
  {
    slug: "allied-health",
    name: "Allied Health",
    blurb: "Physiotherapists, psychologists, dentists, and other allied health practitioners.",
    group: "health",
  },
  {
    slug: "care-support",
    name: "Care & Support",
    blurb: "Aged care, disability support, and community care workers.",
    group: "health",
  },
  {
    slug: "ndis-support",
    name: "NDIS Support Work",
    blurb: "Lawful NDIS support work, disability support, and daily living assistance.",
    group: "ndis",
  },
  {
    slug: "ndis-coordination",
    name: "NDIS Support Coordination",
    blurb: "Support coordination that helps participants use their NDIS plan.",
    group: "ndis",
  },
  {
    slug: "ndis-plan-management",
    name: "NDIS Plan Management",
    blurb: "Plan management for lawful NDIS invoices and provider payments.",
    group: "ndis",
  },
  {
    slug: "ndis-allied-health",
    name: "NDIS Allied Health",
    blurb: "Allied health supports delivered as lawful NDIS work.",
    group: "ndis",
  },
  {
    slug: "engineering",
    name: "Engineering",
    blurb: "Civil, mechanical, electrical, structural, and other engineers.",
    group: "engineering",
  },
  {
    slug: "architecture-design",
    name: "Architecture & Design",
    blurb: "Architects, designers, and drafting professionals.",
    group: "engineering",
  },
  {
    slug: "surveying",
    name: "Surveying",
    blurb: "Land surveyors and building surveyors.",
    group: "engineering",
  },
  {
    slug: "legal-services",
    name: "Legal Services",
    blurb: "Lawyers and legal practitioners offering lawful legal work.",
    group: "professional",
  },
  {
    slug: "accounting",
    name: "Accounting & Bookkeeping",
    blurb: "Accountants, bookkeepers, and tax practitioners.",
    group: "professional",
  },
  {
    slug: "consulting",
    name: "Consulting",
    blurb: "Business, management, and specialist consultants.",
    group: "professional",
  },
  {
    slug: "it-technology",
    name: "IT & Technology",
    blurb: "Computer repair, IT support, software, cybersecurity, and technology services.",
    group: "professional",
  },
  {
    slug: "creative-media",
    name: "Creative & Media",
    blurb: "Designers, writers, photographers, and media professionals.",
    group: "professional",
  },
  {
    slug: "insurance-broking",
    name: "Insurance Broking",
    blurb: "Independent insurance brokers in any country arranging lawful cover for people and businesses.",
    group: "finance",
  },
  {
    slug: "insurer",
    name: "Insurers",
    blurb: "Insurers in any country offering public liability, HBCF, and other lawful cover.",
    group: "finance",
  },
  {
    slug: "money-broking",
    name: "Money Broking",
    blurb: "Finance brokers and finance companies in any country arranging lawful finance.",
    group: "finance",
  },
  {
    slug: "lending",
    name: "Lending",
    blurb: "Lenders and finance companies in any country offering lawful lending.",
    group: "finance",
  },
  {
    slug: "financial-services",
    name: "Other Financial Services",
    blurb: "Other lawful financial service providers.",
    group: "finance",
  },
  {
    slug: "cleaning",
    name: "Cleaning",
    blurb: "Domestic, commercial, and specialist cleaning businesses.",
    group: "business",
  },
  {
    slug: "hospitality",
    name: "Hospitality",
    blurb: "Cafes, catering, events, and hospitality businesses.",
    group: "business",
  },
  {
    slug: "transport-logistics",
    name: "Transport & Logistics",
    blurb: "Couriers, removals, freight, and transport operators.",
    group: "business",
  },
  {
    slug: "other-skill",
    name: "Other Skills",
    blurb: "Any other lawful skill or profession not listed above.",
    group: "business",
  },
  {
    slug: "other-business",
    name: "Other Businesses",
    blurb: "Any other lawful business offering goods or services.",
    group: "business",
  },
] as const;

export const TRADE_SLUGS = TRADES.filter((item) => item.group === "trade" || item.group === "labour").map((item) => item.slug);
export const LABOUR_SLUGS = TRADES.filter((item) => item.group === "labour").map((item) => item.slug);
export const TRAINING_SLUGS = TRADES.filter((item) => item.group === "training").map((item) => item.slug);
export const NDIS_SLUGS = TRADES.filter((item) => item.group === "ndis").map((item) => item.slug);
export const WIDER_PROVIDER_SLUGS = TRADES.filter(
  (item) => item.group !== "trade" && item.group !== "labour" && item.group !== "training" && item.group !== "ndis",
).map((item) => item.slug);

export type CurrencyCode = string;

export const LAUNCH_SEQUENCE = [
  "nsw",
  "australia",
  "new_zealand",
  "united_kingdom",
  "canada",
  "united_states",
  "world",
] as const;

export type MarketPhase = (typeof LAUNCH_SEQUENCE)[number];

/** Live trading is open through this phase of the published launch order. */
export const CURRENT_LAUNCH_PHASE: MarketPhase = "world";

export type AustralianStateCode = "NSW" | "VIC" | "QLD" | "WA" | "SA" | "TAS" | "ACT" | "NT";

export type Market = {
  region: string;
  country: string;
  currency: CurrencyCode;
  locale: string;
  timezone: string;
  phase: MarketPhase;
  blurb: string;
  state?: AustralianStateCode;
};

export const AUSTRALIAN_STATES: readonly { code: AustralianStateCode; name: string }[] = [
  { code: "NSW", name: "New South Wales" },
  { code: "VIC", name: "Victoria" },
  { code: "QLD", name: "Queensland" },
  { code: "WA", name: "Western Australia" },
  { code: "SA", name: "South Australia" },
  { code: "TAS", name: "Tasmania" },
  { code: "ACT", name: "Australian Capital Territory" },
  { code: "NT", name: "Northern Territory" },
] as const;

export const PUBLIC_ROADMAP = [
  {
    id: "worldwide_live",
    status: "live" as const,
    label: "Worldwide live trading",
  },
  { id: "cross_border", status: "live" as const, label: "Cross-border jobs and quotes" },
  { id: "multilingual", status: "live" as const, label: "Multilingual marketplace access" },
] as const;

export const LIVE_COUNTRIES = MARKETPLACE_COUNTRIES;
export type LiveCountry = string;

export const MARKETS: readonly Market[] = [
  {
    region: "Sydney",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Sydney",
    phase: "nsw",
    state: "NSW",
    blurb: "Primary live marketplace area for job requests, quotes, and bookings.",
  },
  {
    region: "Central Coast",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Sydney",
    phase: "nsw",
    state: "NSW",
    blurb: "NSW coastal launch area covering Gosford, Terrigal, and Wyong samples.",
  },
  {
    region: "Newcastle",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Sydney",
    phase: "nsw",
    state: "NSW",
    blurb: "Hunter launch area covering Newcastle and Lake Macquarie samples.",
  },
  {
    region: "Wider NSW",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Sydney",
    phase: "nsw",
    state: "NSW",
    blurb: "NSW coverage beyond the three primary cities, including Illawarra samples.",
  },
  {
    region: "Melbourne",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Melbourne",
    phase: "australia",
    state: "VIC",
    blurb: "Live Victorian market for job requests, quotes, and bookings.",
  },
  {
    region: "Brisbane",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Brisbane",
    phase: "australia",
    state: "QLD",
    blurb: "Live Queensland market for job requests, quotes, and bookings.",
  },
  {
    region: "Gold Coast",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Brisbane",
    phase: "australia",
    state: "QLD",
    blurb: "Live Queensland market covering the Gold Coast and nearby suburbs.",
  },
  {
    region: "Perth",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Perth",
    phase: "australia",
    state: "WA",
    blurb: "Live Western Australian market for job requests, quotes, and bookings.",
  },
  {
    region: "Adelaide",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Adelaide",
    phase: "australia",
    state: "SA",
    blurb: "Live South Australian market for job requests, quotes, and bookings.",
  },
  {
    region: "Canberra",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Sydney",
    phase: "australia",
    state: "ACT",
    blurb: "Live Australian Capital Territory market for job requests, quotes, and bookings.",
  },
  {
    region: "Hobart",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Hobart",
    phase: "australia",
    state: "TAS",
    blurb: "Live Tasmanian market for job requests, quotes, and bookings.",
  },
  {
    region: "Darwin",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Darwin",
    phase: "australia",
    state: "NT",
    blurb: "Live Northern Territory market for job requests, quotes, and bookings.",
  },
  {
    region: "Wider Australia",
    country: "Australia",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Sydney",
    phase: "australia",
    blurb: "Australian coverage beyond the listed cities, including regional towns.",
  },
  {
    region: "Auckland",
    country: "New Zealand",
    currency: "NZD",
    locale: "en-NZ",
    timezone: "Pacific/Auckland",
    phase: "new_zealand",
    blurb: "Live Auckland market for job requests, quotes, and bookings.",
  },
  {
    region: "Wellington",
    country: "New Zealand",
    currency: "NZD",
    locale: "en-NZ",
    timezone: "Pacific/Auckland",
    phase: "new_zealand",
    blurb: "Live New Zealand capital market for job requests, quotes, and bookings.",
  },
  {
    region: "Christchurch",
    country: "New Zealand",
    currency: "NZD",
    locale: "en-NZ",
    timezone: "Pacific/Auckland",
    phase: "new_zealand",
    blurb: "Live Canterbury market covering Christchurch and nearby suburbs.",
  },
  {
    region: "Hamilton",
    country: "New Zealand",
    currency: "NZD",
    locale: "en-NZ",
    timezone: "Pacific/Auckland",
    phase: "new_zealand",
    blurb: "Live Waikato market covering Hamilton and nearby towns.",
  },
  {
    region: "Tauranga",
    country: "New Zealand",
    currency: "NZD",
    locale: "en-NZ",
    timezone: "Pacific/Auckland",
    phase: "new_zealand",
    blurb: "Live Bay of Plenty market covering Tauranga and nearby suburbs.",
  },
  {
    region: "Queenstown",
    country: "New Zealand",
    currency: "NZD",
    locale: "en-NZ",
    timezone: "Pacific/Auckland",
    phase: "new_zealand",
    blurb: "Live Otago market covering Queenstown and nearby towns.",
  },
  {
    region: "Dunedin",
    country: "New Zealand",
    currency: "NZD",
    locale: "en-NZ",
    timezone: "Pacific/Auckland",
    phase: "new_zealand",
    blurb: "Live Otago market covering Dunedin and nearby suburbs.",
  },
  {
    region: "Wider New Zealand",
    country: "New Zealand",
    currency: "NZD",
    locale: "en-NZ",
    timezone: "Pacific/Auckland",
    phase: "new_zealand",
    blurb: "New Zealand coverage beyond the listed cities, including regional towns.",
  },
  {
    region: "London",
    country: "United Kingdom",
    currency: "GBP",
    locale: "en-GB",
    timezone: "Europe/London",
    phase: "united_kingdom",
    blurb: "Live United Kingdom market for job requests, quotes, and bookings.",
  },
  {
    region: "Manchester",
    country: "United Kingdom",
    currency: "GBP",
    locale: "en-GB",
    timezone: "Europe/London",
    phase: "united_kingdom",
    blurb: "Live northern England market for job requests, quotes, and bookings.",
  },
  {
    region: "Birmingham",
    country: "United Kingdom",
    currency: "GBP",
    locale: "en-GB",
    timezone: "Europe/London",
    phase: "united_kingdom",
    blurb: "Live Midlands market for job requests, quotes, and bookings.",
  },
  {
    region: "Edinburgh",
    country: "United Kingdom",
    currency: "GBP",
    locale: "en-GB",
    timezone: "Europe/London",
    phase: "united_kingdom",
    blurb: "Live Scotland market covering Edinburgh, Leith, and nearby towns.",
  },
  {
    region: "Glasgow",
    country: "United Kingdom",
    currency: "GBP",
    locale: "en-GB",
    timezone: "Europe/London",
    phase: "united_kingdom",
    blurb: "Live Scotland market covering Glasgow and nearby towns.",
  },
  {
    region: "Cardiff",
    country: "United Kingdom",
    currency: "GBP",
    locale: "en-GB",
    timezone: "Europe/London",
    phase: "united_kingdom",
    blurb: "Live Wales market covering Cardiff and nearby towns.",
  },
  {
    region: "Belfast",
    country: "United Kingdom",
    currency: "GBP",
    locale: "en-GB",
    timezone: "Europe/London",
    phase: "united_kingdom",
    blurb: "Live Northern Ireland market covering Belfast and nearby towns.",
  },
  {
    region: "Wider United Kingdom",
    country: "United Kingdom",
    currency: "GBP",
    locale: "en-GB",
    timezone: "Europe/London",
    phase: "united_kingdom",
    blurb: "United Kingdom coverage beyond the listed cities, including regional towns.",
  },
  {
    region: "Toronto",
    country: "Canada",
    currency: "CAD",
    locale: "en-CA",
    timezone: "America/Toronto",
    phase: "canada",
    blurb: "Live Canadian market for job requests, quotes, and bookings.",
  },
  {
    region: "Vancouver",
    country: "Canada",
    currency: "CAD",
    locale: "en-CA",
    timezone: "America/Vancouver",
    phase: "canada",
    blurb: "Live British Columbia market for job requests, quotes, and bookings.",
  },
  {
    region: "Wider Canada",
    country: "Canada",
    currency: "CAD",
    locale: "en-CA",
    timezone: "America/Toronto",
    phase: "canada",
    blurb: "Canadian coverage beyond Toronto and Vancouver.",
  },
  {
    region: "New York",
    country: "United States",
    currency: "USD",
    locale: "en-US",
    timezone: "America/New_York",
    phase: "united_states",
    blurb: "Live United States market for job requests, quotes, and bookings.",
  },
  {
    region: "Los Angeles",
    country: "United States",
    currency: "USD",
    locale: "en-US",
    timezone: "America/Los_Angeles",
    phase: "united_states",
    blurb: "Live West Coast market for job requests, quotes, and bookings.",
  },
  {
    region: "Wider United States",
    country: "United States",
    currency: "USD",
    locale: "en-US",
    timezone: "America/Chicago",
    phase: "united_states",
    blurb: "United States coverage beyond New York and Los Angeles.",
  },
  {
    region: "Singapore",
    country: "Singapore",
    currency: "SGD",
    locale: "en-SG",
    timezone: "Asia/Singapore",
    phase: "world",
    blurb: "Live Singapore market for job requests, quotes, and bookings.",
  },
  {
    region: "Dubai",
    country: "United Arab Emirates",
    currency: "AED",
    locale: "en-AE",
    timezone: "Asia/Dubai",
    phase: "world",
    blurb: "Live Dubai market for job requests, quotes, and bookings.",
  },
  {
    region: "Hong Kong",
    country: "Hong Kong",
    currency: "HKD",
    locale: "en-HK",
    timezone: "Asia/Hong_Kong",
    phase: "world",
    blurb: "Live Hong Kong market for job requests, quotes, and bookings.",
  },
  {
    region: "Paris",
    country: "France",
    currency: "EUR",
    locale: "fr-FR",
    timezone: "Europe/Paris",
    phase: "world",
    blurb: "Live France market for job requests, quotes, and bookings.",
  },
  {
    region: "Berlin",
    country: "Germany",
    currency: "EUR",
    locale: "de-DE",
    timezone: "Europe/Berlin",
    phase: "world",
    blurb: "Live Germany market for job requests, quotes, and bookings.",
  },
  {
    region: "Madrid",
    country: "Spain",
    currency: "EUR",
    locale: "es-ES",
    timezone: "Europe/Madrid",
    phase: "world",
    blurb: "Live Spain market for job requests, quotes, and bookings.",
  },
  {
    region: "Mumbai",
    country: "India",
    currency: "INR",
    locale: "en-IN",
    timezone: "Asia/Kolkata",
    phase: "world",
    blurb: "Live India market for job requests, quotes, and bookings.",
  },
  {
    region: "Tokyo",
    country: "Japan",
    currency: "JPY",
    locale: "ja-JP",
    timezone: "Asia/Tokyo",
    phase: "world",
    blurb: "Live Japan market for job requests, quotes, and bookings.",
  },
  {
    region: "Johannesburg",
    country: "South Africa",
    currency: "ZAR",
    locale: "en-ZA",
    timezone: "Africa/Johannesburg",
    phase: "world",
    blurb: "Live South Africa market for job requests, quotes, and bookings.",
  },
  {
    region: "São Paulo",
    country: "Brazil",
    currency: "BRL",
    locale: "pt-BR",
    timezone: "America/Sao_Paulo",
    phase: "world",
    blurb: "Live Brazil market for job requests, quotes, and bookings.",
  },
  {
    region: "Remote",
    country: "Remote",
    currency: "USD",
    locale: "en",
    timezone: "UTC",
    phase: "world",
    blurb: "Remote work that can be delivered across locations and time zones.",
  },
  {
    region: "Cross-Border",
    country: "Cross-Border",
    currency: "USD",
    locale: "en",
    timezone: "UTC",
    phase: "world",
    blurb: "Cross-border requests that can be viewed and quoted from another country.",
  },
  {
    region: "International",
    country: "International",
    currency: "USD",
    locale: "en",
    timezone: "UTC",
    phase: "world",
    blurb: "International requests open to providers in any country.",
  },
  {
    region: "Worldwide",
    country: "Worldwide",
    currency: "USD",
    locale: "en",
    timezone: "UTC",
    phase: "world",
    blurb: "Live worldwide coverage for job requests outside the listed cities.",
  },
] as const;

export const REGIONS = MARKETS.map((market) => market.region);

function phaseIndex(phase: MarketPhase): number {
  return LAUNCH_SEQUENCE.indexOf(phase);
}

export function isLivePhase(phase: MarketPhase): boolean {
  return phaseIndex(phase) <= phaseIndex(CURRENT_LAUNCH_PHASE);
}

export function marketsForPhase(phase: MarketPhase): Market[] {
  return MARKETS.filter((market) => market.phase === phase);
}

export const AU_LAUNCH_REGIONS = marketsForPhase("nsw").map((market) => market.region);

export const WIDER_AUSTRALIA_REGIONS = marketsForPhase("australia").map((market) => market.region);

export const NEW_ZEALAND_REGIONS = marketsForPhase("new_zealand").map((market) => market.region);

export const UNITED_KINGDOM_REGIONS = marketsForPhase("united_kingdom").map((market) => market.region);

export const CANADA_REGIONS = marketsForPhase("canada").map((market) => market.region);

export const UNITED_STATES_REGIONS = marketsForPhase("united_states").map((market) => market.region);

export const WORLD_REGIONS = marketsForPhase("world").map((market) => market.region);

export const AUSTRALIAN_REGIONS = [...AU_LAUNCH_REGIONS, ...WIDER_AUSTRALIA_REGIONS] as const;

export const LIVE_REGIONS = MARKETS.filter((market) => isLivePhase(market.phase)).map((market) => market.region);

export const ACTIVE_REGIONS = LIVE_REGIONS;

export const INTERNATIONAL_REGIONS = MARKETS.filter((market) => market.country !== "Australia").map(
  (market) => market.region,
);

export const HELD_REGIONS = MARKETS.filter((market) => !isLivePhase(market.phase)).map((market) => market.region);

/** @deprecated Use HELD_REGIONS. Kept so older copy and filters still resolve. */
export const DEFERRED_REGIONS = HELD_REGIONS;

export const VERIFICATION_STATUSES = [
  "Unverified",
  "Documents Submitted",
  "Under Review",
  "Compliance Checked",
] as const;

export const JOB_STATUSES = ["Open", "Quoted", "Booked", "In Progress", "Completed", "Cancelled"] as const;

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

export function isHeldRegion(value: string): boolean {
  return HELD_REGIONS.includes(value);
}

export function isDeferredRegion(value: string): boolean {
  return isHeldRegion(value);
}

export function isAustralianRegion(value: string): boolean {
  return (AUSTRALIAN_REGIONS as readonly string[]).includes(value);
}

export function isNewZealandRegion(value: string): boolean {
  return NEW_ZEALAND_REGIONS.includes(value);
}

export function isLiveCountry(value: string): value is LiveCountry {
  return isSupportedCountry(value) || (LIVE_COUNTRIES as readonly string[]).includes(value);
}

export function regionsForCountry(country: string): string[] {
  const normalized = normalizeCountry(country) || country;
  return MARKETS.filter((market) => market.country === normalized && isLivePhase(market.phase)).map(
    (market) => market.region,
  );
}

export function isActiveRegion(value: string): boolean {
  const region = value.trim();
  if (!region) return false;
  if (LIVE_REGIONS.includes(region) || isSpecialLocation(region) || isSupportedCountry(region)) return true;
  return region.length >= 2 && region.length <= 80;
}

export function isValidJobLocation(region: string, country?: string | null): boolean {
  const city = region.trim();
  const nation = normalizeCountry(country) || (country ?? "").trim();
  if (!city) return false;
  if (isSpecialLocation(city) || isSpecialLocation(nation)) return true;
  if (nation && isSupportedCountry(nation) && city.length >= 2 && city.length <= 80) return true;
  return isActiveRegion(city);
}

export function countryForRegion(region: string | null | undefined, country?: string | null): string {
  const explicit = normalizeCountry(country);
  if (explicit) return explicit;
  const market = marketForRegion(region ?? "");
  if (market) return market.country;
  if (isSupportedCountry(region)) return normalizeCountry(region);
  return "";
}

/** City names repeat across countries, so a market only counts when it is in the country that was given. */
function marketInCountry(region: string | null | undefined, country?: string | null): Market | undefined {
  const market = marketForRegion(region ?? "");
  const nation = normalizeCountry(country);
  return market && isSupportedCountry(nation) && !isSpecialLocation(nation) && nation !== market.country ? undefined : market;
}

export function currencyForRegion(region: string | null | undefined, country?: string | null): CurrencyCode {
  const market = marketInCountry(region, country);
  if (market) return market.currency;
  const nation = countryForRegion(region, country);
  if (nation) return currencyForCountry(nation);
  return "USD";
}

export function timezoneForRegion(region: string | null | undefined, country?: string | null): string {
  const market = marketInCountry(region, country);
  if (market) return market.timezone;
  return timezoneForCountry(countryForRegion(region, country) || country);
}

/** The country of each service area, by region, where it is known. */
export type RegionCountries = Record<string, string | null>;

/**
 * A listed city is in its own country unless the provider typed it with another one. An area that was already saved
 * keeps its country, because city names repeat across countries.
 */
export function serviceAreaCountry(
  region: string,
  saved?: string | null,
  typed?: { city: string; country: string },
): string | null {
  if (typed?.city === region && typed.country) return typed.country;
  return saved || countryForRegion(region) || typed?.country || null;
}

export function currenciesForRegions(
  regions: readonly string[],
  country?: string | null,
  countries?: RegionCountries,
): CurrencyCode[] {
  return [...new Set(regions.map((region) => currencyForRegion(region, countries?.[region] ?? country)))];
}

/** The place whose currency fits every region, or undefined when they use more than one. */
export function sharedCurrencyPlace(provider: {
  regions: readonly string[];
  country?: string | null;
  region_countries?: RegionCountries;
}): { region: string; country: string | null } | undefined {
  const region = provider.regions[0];
  if (!region || currenciesForRegions(provider.regions, provider.country, provider.region_countries).length > 1) {
    return undefined;
  }
  return { region, country: provider.region_countries?.[region] ?? provider.country ?? null };
}

export function stripeCurrencyForRegion(region: string | null | undefined): string {
  return currencyForRegion(region).toLowerCase();
}

export function localeForRegion(region: string | null | undefined, country?: string | null): string {
  const market = marketInCountry(region, country);
  if (market) return market.locale;
  return localeForCountry(countryForRegion(region, country) || country);
}

export function phaseLabel(phase: MarketPhase): string {
  if (phase === "nsw") return "NSW launch";
  if (phase === "australia") return "Australia-wide";
  if (phase === "new_zealand") return "New Zealand";
  if (phase === "united_kingdom") return "United Kingdom";
  if (phase === "canada") return "Canada";
  if (phase === "united_states") return "United States";
  return "Global";
}

export function quoteCurrencyCopy(phase: MarketPhase): string {
  if (phase === "new_zealand") return "Quotes use New Zealand dollars (NZD).";
  if (phase === "nsw" || phase === "australia") return "Quotes use Australian dollars (AUD).";
  return "Quotes use the local currency for this market.";
}

export function launchSequenceCopy(): string {
  return "Local and international live trading. Local work is listed in every city and region, and anyone in any country can post a job or service request, including international and cross-border work.";
}

export function stateName(code: AustralianStateCode): string {
  return AUSTRALIAN_STATES.find((state) => state.code === code)?.name ?? code;
}

export function regionsForState(code: AustralianStateCode): string[] {
  return MARKETS.filter((market) => market.state === code).map((market) => market.region);
}

export function isAustralianStateCode(value: string): value is AustralianStateCode {
  return AUSTRALIAN_STATES.some((state) => state.code === value);
}

export function primaryRegionForState(code: AustralianStateCode): string {
  return regionsForState(code)[0] ?? "Sydney";
}
