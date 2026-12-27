import type { Job } from "./types";

export type DemoJob = Job & {
  category: "trade" | "profession" | "medical" | "ndis" | "training";
};

const NOW = "2026-12-01T00:00:00.000Z";

function demoJob(
  index: number,
  title: string,
  trade_slug: string,
  suburb: string,
  region: string,
  description: string,
  category: DemoJob["category"],
  budgetMin: number,
  budgetMax: number,
  status: Job["status"] = "Open",
): DemoJob {
  return {
    id: `demo-job-${String(index).padStart(2, "0")}`,
    customer_id: "demo-customer",
    title: title.startsWith("Demo — ") || title.startsWith("Sample — ") ? title : `Demo — ${title}`,
    trade_slug,
    suburb,
    region,
    country: "Australia",
    description: description.startsWith("Demo job only.") || description.startsWith("Sample job:")
      ? description
      : `Demo job only. ${description} This is not a live customer request.`,
    budget_min: String(budgetMin),
    budget_max: String(budgetMax),
    urgency: index % 3 === 0 ? "urgent" : index % 2 === 0 ? "this_week" : "flexible",
    status,
    booked_quote_id: null,
    is_sample: true,
    created_at: NOW,
    updated_at: NOW,
    customer_name: "Demo customer",
    quote_count: 0,
    max_quotes: 3,
    lead_credits: 0,
    category,
  };
}

export const SEEDED_DEMO_JOBS: DemoJob[] = [
  demoJob(101, "Sample — Switchboard upgrade in Bondi", "electrical", "Bondi", "Sydney", "Sample job: replace an older switchboard, add RCD protection and label circuits for a two-storey terrace.", "trade", 1800, 3200, "Quoted"),
  demoJob(102, "Sample — Leaking kitchen mixer", "plumbing", "Bondi", "Sydney", "Sample job: kitchen mixer dripping overnight. Need diagnosis and repair or replacement.", "trade", 180, 450, "Open"),
  demoJob(103, "Sample — Deck restoration in Gosford", "carpentry", "Gosford", "Central Coast", "Sample job: sand, repair boards and re-oil a 28sqm hardwood deck.", "trade", 2200, 3800, "Quoted"),
  demoJob(104, "Sample — Retaining wall repair", "landscaping-pools", "Newcastle", "Newcastle", "Sample job: rebuild a failing timber sleeper wall behind a townhouse courtyard.", "trade", 3500, 6200, "Open"),
  demoJob(105, "Sample — Ducted air service", "hvac", "Chatswood", "Sydney", "Sample job: annual service of a ducted system plus check of two zone motors.", "trade", 280, 520, "Booked"),
  demoJob(106, "Sample — Roof leak after storms", "roofing", "Chatswood", "Sydney", "Sample job: water staining on upstairs ceiling after heavy rain. Trace and repair.", "trade", 600, 1800, "In Progress"),
  demoJob(107, "Sample — Interior repaint of apartment", "painting", "Terrigal", "Central Coast", "Sample job: two-bedroom apartment interior repaint, walls and ceilings.", "trade", 2400, 3600, "Completed"),
  demoJob(108, "Sample — EV charger install", "electrical", "Hamilton", "Newcastle", "Sample job: install a 7kW home EV charger with dedicated circuit.", "trade", 1400, 2400, "Open"),
  demoJob(109, "Sample — Solar battery consult", "solar", "Bondi", "Sydney", "Sample job: assess roof and switchboard for a 10kWh battery retrofit.", "trade", 0, 0, "Open"),
  demoJob(110, "Sample — Driveway excavation", "civil", "Chatswood", "Sydney", "Sample job: cut and prepare a new driveway base after tree removal.", "trade", 4000, 7500, "Open"),
];

export const DEMO_JOBS: DemoJob[] = [
  demoJob(1, "Switchboard upgrade", "electrical", "Parramatta", "Sydney", "Replace an older switchboard and add RCD protection.", "trade", 1800, 3200),
  demoJob(2, "Kitchen mixer leak", "plumbing", "Bondi", "Sydney", "Diagnose and repair a dripping kitchen mixer.", "trade", 180, 450),
  demoJob(3, "Deck restoration", "carpentry", "Gosford", "Central Coast", "Sand, repair, and re-oil a hardwood deck.", "trade", 2200, 3800),
  demoJob(4, "Retaining wall repair", "landscaping-pools", "Newcastle", "Newcastle", "Rebuild a failing timber sleeper wall.", "trade", 3500, 6200),
  demoJob(5, "Roof leak tracing", "roofing", "Terrigal", "Central Coast", "Find and repair a leak above the living room.", "trade", 450, 1200),
  demoJob(6, "Interior repaint", "painting", "Hamilton", "Newcastle", "Repaint living areas in a two-bedroom unit.", "trade", 1600, 2800),
  demoJob(7, "Split-system service", "hvac", "Chatswood", "Sydney", "Service two split systems before summer.", "trade", 220, 480),
  demoJob(8, "Solar battery check", "solar", "Wyong", "Central Coast", "Inspect an existing solar and battery system.", "trade", 280, 650),
  demoJob(9, "Driveway drainage", "civil", "Mayfield", "Newcastle", "Improve driveway drainage after heavy rain.", "trade", 1800, 3600),
  demoJob(10, "Bathroom renovation", "building", "Marrickville", "Sydney", "Coordinate a compact bathroom renovation.", "trade", 12000, 22000),
  demoJob(11, "Fence replacement", "carpentry", "Penrith", "Sydney", "Replace a side boundary fence.", "trade", 2400, 4100),
  demoJob(12, "Hot water replacement", "plumbing", "Gosford", "Central Coast", "Replace a failed electric hot water unit.", "trade", 1400, 2600),
  demoJob(13, "Smoke alarm upgrade", "electrical", "Charlestown", "Newcastle", "Install interconnected smoke alarms.", "trade", 350, 780),
  demoJob(14, "Garden tidy and mulch", "landscaping-pools", "Dee Why", "Sydney", "Clear garden beds and lay mulch.", "trade", 400, 900),
  demoJob(15, "Office fit-out labour", "general-labour", "Sydney", "Sydney", "Provide labour for a small office fit-out.", "trade", 800, 1600),
  demoJob(16, "NDIS community support", "ndis-support", "Newcastle", "Newcastle", "Demo request for community access support.", "ndis", 120, 280),
  demoJob(17, "In-home nursing visit", "nursing", "Central Coast", "Central Coast", "Demo request for a post-visit nursing check.", "medical", 150, 320),
  demoJob(18, "English tutoring block", "english-teaching", "Sydney", "Sydney", "Demo request for a short English tutoring block.", "training", 200, 480),
  demoJob(19, "Bookkeeping catch-up", "accounting", "Parramatta", "Sydney", "Demo request to catch up quarterly bookkeeping.", "profession", 400, 900),
  demoJob(20, "Conveyancing enquiry", "legal-services", "Newcastle", "Newcastle", "Demo request for a residential conveyancing quote.", "profession", 900, 1800),
  demoJob(21, "Physio home visit", "allied-health", "Terrigal", "Central Coast", "Demo request for a home physiotherapy visit.", "medical", 120, 240),
  demoJob(22, "Disability support plan", "ndis-support", "Sydney", "Sydney", "Demo request to review an NDIS support plan.", "ndis", 180, 360),
  demoJob(23, "Trade apprenticeship mentoring", "trade-education", "Newcastle", "Newcastle", "Demo request for workplace trade mentoring.", "training", 250, 500),
  demoJob(24, "EV charger install", "electrical", "Wyong", "Central Coast", "Install a home EV charger on an existing circuit.", "trade", 1200, 2400),
];

export const DEMO_POSTING_EXAMPLES = [
  { trade: "electrical", titleKey: "cardTradiesTitle", href: "/jobs/new?trade=electrical" },
  { trade: "nursing", titleKey: "cardProfessionalsTitle", href: "/jobs/new?trade=nursing" },
  { trade: "ndis-support", titleKey: "ndisTitle", href: "/jobs/new?trade=ndis-support" },
  { trade: "english-teaching", titleKey: "cardEducatorsTitle", href: "/jobs/new?trade=english-teaching" },
] as const;

export function isDemoJobId(id: string): boolean {
  return /^demo-job-\d{2,3}$/.test(id);
}

export function getDemoJob(id: string): DemoJob | null {
  return [...SEEDED_DEMO_JOBS, ...DEMO_JOBS].find((job) => job.id === id) ?? null;
}

export function listDemoJobsForAreas(regions: string[] | null | undefined): DemoJob[] {
  const wanted = new Set((regions ?? []).filter(Boolean));
  const catalog = [...SEEDED_DEMO_JOBS, ...DEMO_JOBS];
  if (wanted.size === 0) return catalog;
  const matched = catalog.filter((job) => wanted.has(job.region));
  return matched.length > 0 ? matched : catalog;
}

export function listDemoJobsForCustomer(): DemoJob[] {
  return [...SEEDED_DEMO_JOBS, ...DEMO_JOBS];
}

export function mergeDemoJobs(
  seeded: Job[],
  generated: DemoJob[],
  regions?: string[] | null,
  options?: { leadsOnly?: boolean },
): Job[] {
  const wanted = new Set((regions ?? []).filter(Boolean));
  const visible = (job: Job) => {
    if (options?.leadsOnly && job.status !== "Open" && job.status !== "Quoted") return false;
    if (wanted.size === 0) return true;
    return wanted.has(job.region);
  };
  const seededVisible = seeded.filter(visible);
  const seen = new Set(seededVisible.map((job) => job.title));
  const extras = generated.filter((job) => visible(job) && !seen.has(job.title));
  return sortDemoJobs([...seededVisible, ...extras]);
}

const DEMO_REGION_ORDER = [
  "Sydney",
  "Central Coast",
  "Newcastle",
  "Wider NSW",
  "Melbourne",
  "Brisbane",
  "Perth",
  "Adelaide",
];

export function sortDemoJobs<T extends { region: string }>(jobs: T[]): T[] {
  return [...jobs].sort((left, right) => {
    const leftRank = DEMO_REGION_ORDER.indexOf(left.region);
    const rightRank = DEMO_REGION_ORDER.indexOf(right.region);
    return (leftRank === -1 ? 99 : leftRank) - (rightRank === -1 ? 99 : rightRank);
  });
}
