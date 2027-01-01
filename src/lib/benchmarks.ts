export const BENCHMARK_YEAR = 2026;

export const BENCHMARK_SOURCES = {
  webBlend:
    "Source: Web Blend — Australian Trade Rates and Call-Out Fee Index 2026 (updated Oct 2026; Award minimums effective 1 July 2026 from Fair Work Ombudsman)",
  tradieScaler: "Source: Tradie Scaler — Australian Tradie Pricing Benchmarks (May 2026)",
  clickSmith:
    "Source: ClickSmith — 2026 Australian Tradie Lead-Cost Benchmarks (updated Nov 2026) & published marketplace models",
} as const;

export const BENCHMARK_DISCLAIMER =
  "Indicative third-party market benchmarks for reference only; actual quotes and competitor plans vary and should be verified directly.";

export const BENCHMARK_CITIES = ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide"] as const;
export type BenchmarkCity = (typeof BENCHMARK_CITIES)[number];

export type LeadCostBandId =
  | "lower-job"
  | "handyman-locksmith"
  | "cleaning-garden-pest"
  | "higher-job"
  | "outdoor-structure"
  | "reno-build";

export type RateIndexTrade = {
  id: string;
  name: string;
  nameKey: BenchmarkTradeNameKey;
  aliases: readonly string[];
  tradeSlug: string;
  specialtySlug: string;
  hourly: string;
  typicalHourly: string | null;
  callOut: string | null;
  typicalCallOut: string | null;
  minimum: string | null;
  dayRate: string | null;
  typicalDayRate: string | null;
  quoteBasis: string | null;
  awardMin: string;
  leadBand: LeadCostBandId;
};

export type CityRateRow = {
  tradeId: string;
  name: string;
  nameKey: BenchmarkTradeNameKey;
  kind: "hourly-range" | "starting" | "average";
  rates: Record<BenchmarkCity, string>;
};

export type PricingTierTrade = {
  id: string;
  name: string;
  nameKey: BenchmarkTradeNameKey;
  aliases: readonly string[];
  tradeSlug: string;
  specialtySlug: string;
  unit: "hour" | "sqm";
  entry: string;
  market: string;
  premium: string;
  leadBand: LeadCostBandId;
};

export type LeadCostBand = {
  id: LeadCostBandId;
  label: string;
  shared: string;
  exclusive: string;
};

export type BenchmarkTradeNameKey =
  | "benchmarksTradeElectrician"
  | "benchmarksTradePlumber"
  | "benchmarksTradeCarpenter"
  | "benchmarksTradePainter"
  | "benchmarksTradeHandyman"
  | "benchmarksTradeCleaner"
  | "benchmarksTradeGardenerLandscaper"
  | "benchmarksTradeTiler"
  | "benchmarksTradeConcreter"
  | "benchmarksTradePlasterer"
  | "benchmarksTradeLocksmith"
  | "benchmarksTradeFencer"
  | "benchmarksTradeBricklayer"
  | "benchmarksTradeRoofer"
  | "benchmarksTradeGasFitter"
  | "benchmarksTradeBuilderCarpenter"
  | "benchmarksTradeHvac"
  | "benchmarksTradePlastererRenderer"
  | "benchmarksTradeArborist"
  | "benchmarksTradeLandscaper"
  | "benchmarksTradeSolar"
  | "benchmarksTradePestControl";

export const RATE_INDEX_TRADES: readonly RateIndexTrade[] = [
  {
    id: "electrician",
    name: "Electrician",
    nameKey: "benchmarksTradeElectrician",
    aliases: ["electrician", "electrical", "sparky", "electric"],
    tradeSlug: "electrical",
    specialtySlug: "electrician",
    hourly: "$80–$150/hr",
    typicalHourly: "$115",
    callOut: "$50–$150",
    typicalCallOut: "$90",
    minimum: null,
    dayRate: "$650–$1,100 (8-hr)",
    typicalDayRate: null,
    quoteBasis: null,
    awardMin: "$32.19/hr",
    leadBand: "lower-job",
  },
  {
    id: "plumber",
    name: "Plumber",
    nameKey: "benchmarksTradePlumber",
    aliases: ["plumber", "plumbing"],
    tradeSlug: "plumbing",
    specialtySlug: "plumber",
    hourly: "$80–$150/hr",
    typicalHourly: "$120",
    callOut: "$80–$150",
    typicalCallOut: "$100",
    minimum: null,
    dayRate: null,
    typicalDayRate: null,
    quoteBasis: null,
    awardMin: "$32.80/hr",
    leadBand: "lower-job",
  },
  {
    id: "carpenter",
    name: "Carpenter",
    nameKey: "benchmarksTradeCarpenter",
    aliases: ["carpenter", "carpentry"],
    tradeSlug: "carpentry",
    specialtySlug: "carpenter",
    hourly: "$55–$130/hr",
    typicalHourly: "$85",
    callOut: "$70–$120",
    typicalCallOut: null,
    minimum: null,
    dayRate: "$400–$900",
    typicalDayRate: "$620",
    quoteBasis: null,
    awardMin: "$31.95/hr",
    leadBand: "outdoor-structure",
  },
  {
    id: "painter",
    name: "Painter",
    nameKey: "benchmarksTradePainter",
    aliases: ["painter", "painting", "decorator"],
    tradeSlug: "painting",
    specialtySlug: "painter-decorator",
    hourly: "$50–$100/hr",
    typicalHourly: "$70",
    callOut: null,
    typicalCallOut: null,
    minimum: "$60–$250",
    dayRate: "$300–$800",
    typicalDayRate: "$500",
    quoteBasis: null,
    awardMin: "$31.12/hr",
    leadBand: "reno-build",
  },
  {
    id: "handyman",
    name: "Handyman",
    nameKey: "benchmarksTradeHandyman",
    aliases: ["handyman", "odd jobs", "maintenance"],
    tradeSlug: "other-skill",
    specialtySlug: "handyman",
    hourly: "$40–$100/hr",
    typicalHourly: "$60",
    callOut: null,
    typicalCallOut: null,
    minimum: "1-hr min $40–$100",
    dayRate: null,
    typicalDayRate: null,
    quoteBasis: null,
    awardMin: "$31.95/hr",
    leadBand: "handyman-locksmith",
  },
  {
    id: "cleaner",
    name: "Cleaner",
    nameKey: "benchmarksTradeCleaner",
    aliases: ["cleaner", "cleaning", "house clean"],
    tradeSlug: "cleaning",
    specialtySlug: "cleaner",
    hourly: "$55–$90/hr",
    typicalHourly: "$55.37",
    callOut: null,
    typicalCallOut: null,
    minimum: "2-hr min",
    dayRate: null,
    typicalDayRate: null,
    quoteBasis: null,
    awardMin: "$27.08/hr",
    leadBand: "cleaning-garden-pest",
  },
  {
    id: "gardener-landscaper",
    name: "Gardener / Landscaper",
    nameKey: "benchmarksTradeGardenerLandscaper",
    aliases: ["gardener", "landscaper", "landscaping", "lawn"],
    tradeSlug: "landscaping-pools",
    specialtySlug: "gardener",
    hourly: "$40–$100/hr",
    typicalHourly: "$68.19",
    callOut: null,
    typicalCallOut: null,
    minimum: "Min varies from $70",
    dayRate: null,
    typicalDayRate: null,
    quoteBasis: null,
    awardMin: "$29.45/hr",
    leadBand: "cleaning-garden-pest",
  },
  {
    id: "tiler",
    name: "Tiler",
    nameKey: "benchmarksTradeTiler",
    aliases: ["tiler", "tiling", "tiles"],
    tradeSlug: "other-skill",
    specialtySlug: "tiler",
    hourly: "$45–$120/hr",
    typicalHourly: "$70",
    callOut: null,
    typicalCallOut: null,
    minimum: "Min charge $300–$500",
    dayRate: null,
    typicalDayRate: null,
    quoteBasis: null,
    awardMin: "$31.95/hr",
    leadBand: "reno-build",
  },
  {
    id: "concreter",
    name: "Concreter",
    nameKey: "benchmarksTradeConcreter",
    aliases: ["concreter", "concrete"],
    tradeSlug: "civil",
    specialtySlug: "concreter",
    hourly: "$60–$120/hr",
    typicalHourly: "$70",
    callOut: null,
    typicalCallOut: null,
    minimum: null,
    dayRate: null,
    typicalDayRate: null,
    quoteBasis: "Quotes per m²",
    awardMin: "$30.86/hr",
    leadBand: "outdoor-structure",
  },
  {
    id: "plasterer",
    name: "Plasterer",
    nameKey: "benchmarksTradePlasterer",
    aliases: ["plasterer", "plastering", "gyprock"],
    tradeSlug: "building",
    specialtySlug: "plasterer",
    hourly: "$50–$120/hr",
    typicalHourly: "$77",
    callOut: null,
    typicalCallOut: null,
    minimum: "$150–$300",
    dayRate: "$350–$850",
    typicalDayRate: null,
    quoteBasis: null,
    awardMin: "$31.76/hr",
    leadBand: "reno-build",
  },
  {
    id: "locksmith",
    name: "Locksmith",
    nameKey: "benchmarksTradeLocksmith",
    aliases: ["locksmith", "locks", "lockout"],
    tradeSlug: "other-skill",
    specialtySlug: "locksmith",
    hourly: "$70–$140/hr",
    typicalHourly: "$100",
    callOut: "$50–$150",
    typicalCallOut: "$100",
    minimum: null,
    dayRate: null,
    typicalDayRate: null,
    quoteBasis: null,
    awardMin: "$29.45/hr",
    leadBand: "handyman-locksmith",
  },
  {
    id: "fencer",
    name: "Fencer",
    nameKey: "benchmarksTradeFencer",
    aliases: ["fencer", "fencing", "fence"],
    tradeSlug: "landscaping-pools",
    specialtySlug: "fencer",
    hourly: "$50–$100/hr",
    typicalHourly: null,
    callOut: null,
    typicalCallOut: null,
    minimum: null,
    dayRate: null,
    typicalDayRate: null,
    quoteBasis: "Quotes per metre",
    awardMin: "$29.47/hr",
    leadBand: "outdoor-structure",
  },
  {
    id: "bricklayer",
    name: "Bricklayer",
    nameKey: "benchmarksTradeBricklayer",
    aliases: ["bricklayer", "bricklaying", "masonry"],
    tradeSlug: "building",
    specialtySlug: "bricklaying-blocklaying",
    hourly: "$45–$120/hr",
    typicalHourly: "$65",
    callOut: null,
    typicalCallOut: null,
    minimum: null,
    dayRate: "$400–$850",
    typicalDayRate: null,
    quoteBasis: null,
    awardMin: "$31.63/hr",
    leadBand: "reno-build",
  },
  {
    id: "roofer",
    name: "Roofer",
    nameKey: "benchmarksTradeRoofer",
    aliases: ["roofer", "roofing", "roof"],
    tradeSlug: "roofing",
    specialtySlug: "roofer",
    hourly: "$40–$90/hr",
    typicalHourly: null,
    callOut: "$80–$350",
    typicalCallOut: null,
    minimum: null,
    dayRate: null,
    typicalDayRate: null,
    quoteBasis: null,
    awardMin: "$31.43/hr",
    leadBand: "outdoor-structure",
  },
];

export const CITY_RATE_ROWS: readonly CityRateRow[] = [
  {
    tradeId: "electrician",
    name: "Electrician",
    nameKey: "benchmarksTradeElectrician",
    kind: "hourly-range",
    rates: {
      Sydney: "$90–$130",
      Melbourne: "$85–$130",
      Brisbane: "$75–$110",
      Perth: "$90–$105",
      Adelaide: "$80–$100",
    },
  },
  {
    tradeId: "plumber",
    name: "Plumber",
    nameKey: "benchmarksTradePlumber",
    kind: "starting",
    rates: {
      Sydney: "$92",
      Melbourne: "$84",
      Brisbane: "$80",
      Perth: "$84",
      Adelaide: "$74",
    },
  },
  {
    tradeId: "carpenter",
    name: "Carpenter",
    nameKey: "benchmarksTradeCarpenter",
    kind: "starting",
    rates: {
      Sydney: "$63",
      Melbourne: "$58",
      Brisbane: "$55",
      Perth: "$58",
      Adelaide: "$51",
    },
  },
  {
    tradeId: "painter",
    name: "Painter",
    nameKey: "benchmarksTradePainter",
    kind: "average",
    rates: {
      Sydney: "$74–$110",
      Melbourne: "$79–$87",
      Brisbane: "$84–$88",
      Perth: "$82–$87",
      Adelaide: "$70–$85",
    },
  },
  {
    tradeId: "cleaner",
    name: "Cleaner",
    nameKey: "benchmarksTradeCleaner",
    kind: "average",
    rates: {
      Sydney: "$62.40",
      Melbourne: "$60.96",
      Brisbane: "$58.02",
      Perth: "$57.23",
      Adelaide: "$54.64",
    },
  },
  {
    tradeId: "plasterer",
    name: "Plasterer",
    nameKey: "benchmarksTradePlasterer",
    kind: "starting",
    rates: {
      Sydney: "$57",
      Melbourne: "$52",
      Brisbane: "$50",
      Perth: "$52",
      Adelaide: "$46",
    },
  },
  {
    tradeId: "bricklayer",
    name: "Bricklayer",
    nameKey: "benchmarksTradeBricklayer",
    kind: "starting",
    rates: {
      Sydney: "$52",
      Melbourne: "$47",
      Brisbane: "$45",
      Perth: "$47",
      Adelaide: "$41",
    },
  },
];

export const PRICING_TIER_TRADES: readonly PricingTierTrade[] = [
  {
    id: "electrician",
    name: "Electrician",
    nameKey: "benchmarksTradeElectrician",
    aliases: ["electrician", "electrical"],
    tradeSlug: "electrical",
    specialtySlug: "electrician",
    unit: "hour",
    entry: "$95–$110",
    market: "$120–$150",
    premium: "$160–$200+",
    leadBand: "lower-job",
  },
  {
    id: "plumber",
    name: "Plumber",
    nameKey: "benchmarksTradePlumber",
    aliases: ["plumber", "plumbing"],
    tradeSlug: "plumbing",
    specialtySlug: "plumber",
    unit: "hour",
    entry: "$100–$120",
    market: "$130–$165",
    premium: "$180–$220+",
    leadBand: "lower-job",
  },
  {
    id: "gas-fitter",
    name: "Gas Fitter",
    nameKey: "benchmarksTradeGasFitter",
    aliases: ["gas fitter", "gasfitter", "gas fitting"],
    tradeSlug: "plumbing",
    specialtySlug: "gas-fitter",
    unit: "hour",
    entry: "$100–$120",
    market: "$130–$160",
    premium: "$170–$210",
    leadBand: "lower-job",
  },
  {
    id: "builder-carpenter",
    name: "Builder / Carpenter",
    nameKey: "benchmarksTradeBuilderCarpenter",
    aliases: ["builder", "carpenter", "building"],
    tradeSlug: "building",
    specialtySlug: "builder",
    unit: "hour",
    entry: "$70–$90",
    market: "$90–$130",
    premium: "$140–$180+",
    leadBand: "reno-build",
  },
  {
    id: "hvac",
    name: "HVAC Technician",
    nameKey: "benchmarksTradeHvac",
    aliases: ["hvac", "air conditioning", "air-con", "refrigeration"],
    tradeSlug: "hvac",
    specialtySlug: "hvac-technician",
    unit: "hour",
    entry: "$90–$110",
    market: "$120–$155",
    premium: "$165–$200",
    leadBand: "higher-job",
  },
  {
    id: "painter",
    name: "Painter",
    nameKey: "benchmarksTradePainter",
    aliases: ["painter", "painting"],
    tradeSlug: "painting",
    specialtySlug: "painter-decorator",
    unit: "hour",
    entry: "$50–$65",
    market: "$65–$90",
    premium: "$95–$130",
    leadBand: "reno-build",
  },
  {
    id: "tiler",
    name: "Tiler",
    nameKey: "benchmarksTradeTiler",
    aliases: ["tiler", "tiling"],
    tradeSlug: "other-skill",
    specialtySlug: "tiler",
    unit: "sqm",
    entry: "$50–$70/sqm",
    market: "$70–$100/sqm",
    premium: "$110–$150+/sqm",
    leadBand: "reno-build",
  },
  {
    id: "plasterer-renderer",
    name: "Plasterer / Renderer",
    nameKey: "benchmarksTradePlastererRenderer",
    aliases: ["plasterer", "renderer", "rendering"],
    tradeSlug: "building",
    specialtySlug: "plasterer",
    unit: "sqm",
    entry: "$40–$55/sqm",
    market: "$55–$80/sqm",
    premium: "$85–$120/sqm",
    leadBand: "reno-build",
  },
  {
    id: "arborist",
    name: "Arborist",
    nameKey: "benchmarksTradeArborist",
    aliases: ["arborist", "tree lopping", "tree"],
    tradeSlug: "landscaping-pools",
    specialtySlug: "arborist-tree-lopping",
    unit: "hour",
    entry: "$120–$150/hr",
    market: "$150–$200/hr",
    premium: "$200–$280/hr",
    leadBand: "cleaning-garden-pest",
  },
  {
    id: "landscaper",
    name: "Landscaper",
    nameKey: "benchmarksTradeLandscaper",
    aliases: ["landscaper", "landscaping"],
    tradeSlug: "landscaping-pools",
    specialtySlug: "landscaper",
    unit: "hour",
    entry: "$55–$75",
    market: "$75–$110",
    premium: "$120–$160",
    leadBand: "outdoor-structure",
  },
  {
    id: "solar",
    name: "Solar Installer",
    nameKey: "benchmarksTradeSolar",
    aliases: ["solar", "solar installer", "pv"],
    tradeSlug: "solar",
    specialtySlug: "solar-installer",
    unit: "hour",
    entry: "$90–$110",
    market: "$110–$145",
    premium: "$150–$190",
    leadBand: "higher-job",
  },
  {
    id: "pest-control",
    name: "Pest Control",
    nameKey: "benchmarksTradePestControl",
    aliases: ["pest", "pest control", "termite"],
    tradeSlug: "other-skill",
    specialtySlug: "pest-control-termite-inspections",
    unit: "hour",
    entry: "$90–$120/hr",
    market: "$120–$160/hr",
    premium: "$170–$250/hr",
    leadBand: "cleaning-garden-pest",
  },
];

export const AFTER_HOURS_BENCHMARKS = {
  standardCallOut: "$85–$150",
  afterHours: "1.5× standard rate",
  afterHoursWindow: "6pm–10pm",
  emergency: "2× standard rate",
  emergencyWindow: "midnight+",
  publicHolidays: "2–2.5× standard rate",
  bestPractice: "communicate emergency rates upfront before dispatch",
} as const;

export const LEAD_COST_BANDS: readonly LeadCostBand[] = [
  {
    id: "lower-job",
    label: "Lower job value (plumbing call-outs, small electrical)",
    shared: "~$15–$60 shared",
    exclusive: "$50–$120 exclusive",
  },
  {
    id: "handyman-locksmith",
    label: "Handyman, locksmith, appliance repair",
    shared: "~$8–$40 shared",
    exclusive: "$40–$90 exclusive",
  },
  {
    id: "cleaning-garden-pest",
    label: "Cleaning, gardening, pest",
    shared: "~$5–$30 shared",
    exclusive: "$30–$70 exclusive",
  },
  {
    id: "higher-job",
    label: "Higher job value (hot water, switchboards, solar)",
    shared: "~$40–$100 shared",
    exclusive: "$90–$200 exclusive",
  },
  {
    id: "outdoor-structure",
    label: "Roofing, decking, fencing, concreting",
    shared: "~$40–$120 shared",
    exclusive: "$100–$250 exclusive",
  },
  {
    id: "reno-build",
    label: "Bathroom/kitchen renos & full builds",
    shared: "~$60–$150 shared",
    exclusive: "$150–$400+ exclusive",
  },
];

export const TRADITIONAL_SHARED_LEAD_PLATFORMS = {
  membership: "$139–$649/month + GST membership",
  sharedConnection: "~$30–$80 per shared connection",
  sharedWith: "shared with up to 3 businesses",
  example: "hipages",
} as const;

export const UBER_TRADIES_PUBLISHED_PRICING = {
  yearlyFrom: "A$30 + GST / year (Lite, 55 credits)",
  yearlyTo: "A$600 + GST / year (Platinum, 850 credits)",
  unlimitedPostcodes: true,
  annualUnlimited: "A$1,200 + GST / 12 months",
  payPerLeadDiscount: "10% off published category prices",
  priorityWindow: "30-minute priority window",
  staleLeadDrop: "open jobs with no quotes after 7 days drop by 1 credit/day until free",
  stripeCurrencies: "accepts any currency supported by Stripe",
  uponPledge:
    "10% of all proceeds go to UPON (United People of Nations, unaffiliated with the United Nations). UPON (United People of Nations) is an independent initiative of Ubertradies founder Andrew Bibby. It has no connection with the United Nations.",
} as const;

export function leadCostBand(id: LeadCostBandId): LeadCostBand {
  const band = LEAD_COST_BANDS.find((item) => item.id === id);
  if (!band) {
    throw new Error(`Unknown lead-cost band: ${id}`);
  }
  return band;
}

export function cityRateForTrade(tradeId: string, city: BenchmarkCity | ""): string | null {
  if (!city) return null;
  const row = CITY_RATE_ROWS.find((item) => item.tradeId === tradeId);
  return row ? row.rates[city] : null;
}

export function postJobHref(tradeSlug: string, specialtySlug: string): string {
  const params = new URLSearchParams({ trade: tradeSlug, specialty: specialtySlug });
  return `/post-job?${params.toString()}`;
}

export function registerTradeHref(tradeSlug: string, specialtySlug: string): string {
  const params = new URLSearchParams({
    role: "provider",
    trade: tradeSlug,
    specialty: specialtySlug,
  });
  return `/register?${params.toString()}`;
}

function haystack(values: readonly string[]): string {
  return values.join(" ").toLowerCase();
}

export function matchesBenchmarkQuery(query: string, values: readonly string[]): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return haystack(values).includes(needle);
}

export function filterRateIndexTrades(query: string): RateIndexTrade[] {
  return RATE_INDEX_TRADES.filter((trade) =>
    matchesBenchmarkQuery(query, [trade.name, trade.id, ...trade.aliases, trade.hourly, trade.awardMin]),
  );
}

export function filterPricingTierTrades(query: string): PricingTierTrade[] {
  return PRICING_TIER_TRADES.filter((trade) =>
    matchesBenchmarkQuery(query, [trade.name, trade.id, ...trade.aliases, trade.entry, trade.market, trade.premium]),
  );
}

export function filterCityRateRows(query: string): CityRateRow[] {
  return CITY_RATE_ROWS.filter((row) => matchesBenchmarkQuery(query, [row.name, row.tradeId]));
}

export const REQUIRED_BENCHMARK_FIGURES = [
  "$80–$150/hr",
  "$115",
  "$50–$150",
  "$90",
  "$650–$1,100 (8-hr)",
  "$32.19/hr",
  "$120",
  "$80–$150",
  "$100",
  "$32.80/hr",
  "$55–$130/hr",
  "$85",
  "$70–$120",
  "$400–$900",
  "$620",
  "$31.95/hr",
  "$50–$100/hr",
  "$70",
  "$60–$250",
  "$300–$800",
  "$500",
  "$31.12/hr",
  "$40–$100/hr",
  "$60",
  "1-hr min $40–$100",
  "$55–$90/hr",
  "$55.37",
  "2-hr min",
  "$27.08/hr",
  "$68.19",
  "Min varies from $70",
  "$29.45/hr",
  "$45–$120/hr",
  "Min charge $300–$500",
  "$60–$120/hr",
  "Quotes per m²",
  "$30.86/hr",
  "$50–$120/hr",
  "$77",
  "$150–$300",
  "$350–$850",
  "$31.76/hr",
  "$70–$140/hr",
  "$50–$100/hr",
  "Quotes per metre",
  "$29.47/hr",
  "$65",
  "$400–$850",
  "$31.63/hr",
  "$40–$90/hr",
  "$80–$350",
  "$31.43/hr",
  "$90–$130",
  "$85–$130",
  "$75–$110",
  "$90–$105",
  "$80–$100",
  "$92",
  "$84",
  "$80",
  "$74",
  "$63",
  "$58",
  "$55",
  "$51",
  "$74–$110",
  "$79–$87",
  "$84–$88",
  "$82–$87",
  "$70–$85",
  "$62.40",
  "$60.96",
  "$58.02",
  "$57.23",
  "$54.64",
  "$57",
  "$52",
  "$50",
  "$46",
  "$47",
  "$45",
  "$41",
  "$95–$110",
  "$120–$150",
  "$160–$200+",
  "$100–$120",
  "$130–$165",
  "$180–$220+",
  "$130–$160",
  "$170–$210",
  "$70–$90",
  "$90–$130",
  "$140–$180+",
  "$90–$110",
  "$120–$155",
  "$165–$200",
  "$50–$65",
  "$65–$90",
  "$95–$130",
  "$50–$70/sqm",
  "$70–$100/sqm",
  "$110–$150+/sqm",
  "$40–$55/sqm",
  "$55–$80/sqm",
  "$85–$120/sqm",
  "$120–$150/hr",
  "$150–$200/hr",
  "$200–$280/hr",
  "$55–$75",
  "$75–$110",
  "$120–$160",
  "$110–$145",
  "$150–$190",
  "$90–$120/hr",
  "$120–$160/hr",
  "$170–$250/hr",
  "$85–$150",
  "1.5× standard rate",
  "2× standard rate",
  "2–2.5× standard rate",
  "~$15–$60 shared",
  "$50–$120 exclusive",
  "~$8–$40 shared",
  "$40–$90 exclusive",
  "~$5–$30 shared",
  "$30–$70 exclusive",
  "~$40–$100 shared",
  "$90–$200 exclusive",
  "~$40–$120 shared",
  "$100–$250 exclusive",
  "~$60–$150 shared",
  "$150–$400+ exclusive",
  "$139–$649/month + GST membership",
  "~$30–$80 per shared connection",
  "A$30 + GST / year (Lite, 55 credits)",
  "A$600 + GST / year (Platinum, 850 credits)",
  "A$1,200 + GST / 12 months",
] as const;

export function publishedBenchmarkCorpus(): string {
  return JSON.stringify({
    sources: BENCHMARK_SOURCES,
    disclaimer: BENCHMARK_DISCLAIMER,
    rateIndex: RATE_INDEX_TRADES,
    cityRates: CITY_RATE_ROWS,
    pricingTiers: PRICING_TIER_TRADES,
    afterHours: AFTER_HOURS_BENCHMARKS,
    leadCosts: LEAD_COST_BANDS,
    traditional: TRADITIONAL_SHARED_LEAD_PLATFORMS,
    uberTradies: UBER_TRADIES_PUBLISHED_PRICING,
  });
}
