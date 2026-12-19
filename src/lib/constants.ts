export const TRADES = [
  { slug: "electrical", name: "Electrical", blurb: "Switchboards, lighting, EV chargers, fault finding." },
  { slug: "plumbing", name: "Plumbing", blurb: "Leaks, hot water, drainage, bathroom fit-offs." },
  { slug: "carpentry", name: "Carpentry", blurb: "Decks, framing, doors, custom joinery." },
  { slug: "landscaping-pools", name: "Structural Landscaping & Pools", blurb: "Retaining walls, pools, outdoor structures." },
  { slug: "building", name: "Building & Construction", blurb: "Renovations, extensions, project coordination." },
  { slug: "roofing", name: "Roofing", blurb: "Repairs, restorations, gutters, leak tracing." },
  { slug: "painting", name: "Painting", blurb: "Interior, exterior, heritage and commercial finishes." },
  { slug: "hvac", name: "HVAC", blurb: "Split systems, ducted air, servicing and replacement." },
  { slug: "solar", name: "Solar & Energy", blurb: "Solar PV, batteries, switchboard upgrades." },
  { slug: "civil", name: "Civil & Earthworks", blurb: "Excavation, drainage, site cuts, driveways." },
] as const;

export const REGIONS = [
  "Sydney",
  "Central Coast",
  "Newcastle",
  "Wider NSW",
  "Melbourne",
  "Brisbane",
  "Perth",
  "Adelaide",
  "Auckland",
  "London",
  "Singapore",
  "Dubai",
] as const;

export const AU_LAUNCH_REGIONS = ["Sydney", "Central Coast", "Newcastle", "Wider NSW"] as const;

export const WIDER_AUSTRALIA_REGIONS = ["Melbourne", "Brisbane", "Perth", "Adelaide"] as const;

export const DEFERRED_REGIONS = ["Auckland", "London", "Singapore", "Dubai"] as const;

export const ACTIVE_REGIONS = [...AU_LAUNCH_REGIONS, ...WIDER_AUSTRALIA_REGIONS] as const;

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
export type Region = (typeof REGIONS)[number];
export type Role = "customer" | "tradie" | "admin";
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];
export type JobStatus = (typeof JOB_STATUSES)[number];

export function tradeName(slug: string): string {
  return TRADES.find((t) => t.slug === slug)?.name ?? slug;
}

export function isTradeSlug(value: string): value is TradeSlug {
  return TRADES.some((t) => t.slug === value);
}

export function isRegion(value: string): boolean {
  return (REGIONS as readonly string[]).includes(value);
}

export function isDeferredRegion(value: string): boolean {
  return (DEFERRED_REGIONS as readonly string[]).includes(value);
}

export function isActiveRegion(value: string): boolean {
  return (ACTIVE_REGIONS as readonly string[]).includes(value);
}
