import { MARKETS, TRADES, type TradeSlug } from "./constants";

export type JobDraft = {
  title: string;
  trade: TradeSlug | "";
  suburb: string;
  region: string;
  description: string;
  urgency: "flexible" | "this_week" | "urgent";
  deferred: boolean;
  budgetMin?: string;
  budgetMax?: string;
  timing?: string;
  photos?: string;
};

export type SecretaryReply = {
  answer: string;
  links: { href: string; label: string }[];
  draft?: string;
  job?: JobDraft;
};

const SUBURBS: { suburb: string; region: string }[] = [
  { suburb: "Surry Hills", region: "Sydney" },
  { suburb: "Camperdown", region: "Sydney" },
  { suburb: "Newtown", region: "Sydney" },
  { suburb: "Parramatta", region: "Sydney" },
  { suburb: "Marrickville", region: "Sydney" },
  { suburb: "Chatswood", region: "Sydney" },
  { suburb: "Penrith", region: "Sydney" },
  { suburb: "Dee Why", region: "Sydney" },
  { suburb: "Bondi", region: "Sydney" },
  { suburb: "Sydney", region: "Sydney" },
  { suburb: "Terrigal", region: "Central Coast" },
  { suburb: "Gosford", region: "Central Coast" },
  { suburb: "Wyong", region: "Central Coast" },
  { suburb: "Central Coast", region: "Central Coast" },
  { suburb: "Charlestown", region: "Newcastle" },
  { suburb: "Hamilton", region: "Newcastle" },
  { suburb: "Mayfield", region: "Newcastle" },
  { suburb: "Newcastle", region: "Newcastle" },
  { suburb: "Wollongong", region: "Wider NSW" },
  { suburb: "Brunswick", region: "Melbourne" },
  { suburb: "Melbourne", region: "Melbourne" },
  { suburb: "West End", region: "Brisbane" },
  { suburb: "Brisbane", region: "Brisbane" },
  { suburb: "Fremantle", region: "Perth" },
  { suburb: "Perth", region: "Perth" },
  { suburb: "Norwood", region: "Adelaide" },
  { suburb: "Adelaide", region: "Adelaide" },
  { suburb: "Ponsonby", region: "Auckland" },
  { suburb: "Auckland", region: "Auckland" },
  { suburb: "Hackney", region: "London" },
  { suburb: "London", region: "London" },
  { suburb: "Tiong Bahru", region: "Singapore" },
  { suburb: "Singapore", region: "Singapore" },
  { suburb: "Jumeirah", region: "Dubai" },
  { suburb: "Dubai", region: "Dubai" },
  { suburb: "Te Aro", region: "Wellington" },
  { suburb: "Wellington", region: "Wellington" },
  { suburb: "Ancoats", region: "Manchester" },
  { suburb: "Manchester", region: "Manchester" },
  { suburb: "Grey Lynn", region: "Auckland" },
  { suburb: "Peckham", region: "London" },
  { suburb: "Katong", region: "Singapore" },
  { suburb: "JLT", region: "Dubai" },
  { suburb: "Southport", region: "Gold Coast" },
  { suburb: "Gold Coast", region: "Gold Coast" },
  { suburb: "Braddon", region: "Canberra" },
  { suburb: "Canberra", region: "Canberra" },
  { suburb: "Battery Point", region: "Hobart" },
  { suburb: "Hobart", region: "Hobart" },
  { suburb: "Stuart Park", region: "Darwin" },
  { suburb: "Darwin", region: "Darwin" },
  { suburb: "Riccarton", region: "Christchurch" },
  { suburb: "Christchurch", region: "Christchurch" },
  { suburb: "Hamilton East", region: "Hamilton" },
  { suburb: "Frankton", region: "Hamilton" },
  { suburb: "Mount Maunganui", region: "Tauranga" },
  { suburb: "Tauranga", region: "Tauranga" },
  { suburb: "Frankton Queenstown", region: "Queenstown" },
  { suburb: "Queenstown", region: "Queenstown" },
  { suburb: "North Dunedin", region: "Dunedin" },
  { suburb: "Dunedin", region: "Dunedin" },
  { suburb: "Waikato", region: "Hamilton" },
  { suburb: "Digbeth", region: "Birmingham" },
  { suburb: "Birmingham", region: "Birmingham" },
  { suburb: "Queen West", region: "Toronto" },
  { suburb: "Toronto", region: "Toronto" },
  { suburb: "Kitsilano", region: "Vancouver" },
  { suburb: "Vancouver", region: "Vancouver" },
  { suburb: "Brooklyn", region: "New York" },
  { suburb: "New York", region: "New York" },
  { suburb: "Silver Lake", region: "Los Angeles" },
  { suburb: "Los Angeles", region: "Los Angeles" },
  { suburb: "Wan Chai", region: "Hong Kong" },
  { suburb: "Hong Kong", region: "Hong Kong" },
];

const TRADE_HINTS: { trade: TradeSlug; pattern: RegExp }[] = [
  {
    trade: "english-teaching",
    pattern: /\b(english (?:language )?(?:teacher|teaching|tutor|tutoring)|esl|efl|tesol|teach(?:ing)? foreigners english)\b/i,
  },
  {
    trade: "nurse-education",
    pattern: /\b(nurse educator|nursing educator|clinical educator|nurse education|health educator)\b/i,
  },
  {
    trade: "trade-education",
    pattern: /\b(trade (?:teacher|educator|trainer|training)|vocational (?:teacher|trainer|training)|tafe|apprentice trainer)\b/i,
  },
  { trade: "tutoring", pattern: /\b(tutor(?:ing)?|homework help|exam prep(?:aration)?)\b/i },
  { trade: "teaching", pattern: /\b(teacher|teaching|classroom|relief teach(?:er|ing)?)\b/i },
  {
    trade: "workplace-training",
    pattern: /\b(workplace trainer|whs training|first aid (?:course|training)|professional development)\b/i,
  },
  { trade: "other-training", pattern: /\b(trainer|training course|educator|coach(?:ing)?)\b/i },
  {
    trade: "insurance-broking",
    pattern: /\b(insurance broker|insurance broking|insurance brokerage)\b/i,
  },
  {
    trade: "money-broking",
    pattern: /\b(money broker|finance broker|mortgage broker|loan broker)\b/i,
  },
  { trade: "lending", pattern: /\b(lender|lending|loan provider|credit provider)\b/i },
  { trade: "nursing", pattern: /\b(nurse|nursing|registered nurse|enrolled nurse)\b/i },
  { trade: "medicine", pattern: /\b(doctor|gp|general practitioner|physician|medical practitioner)\b/i },
  {
    trade: "allied-health",
    pattern: /\b(physio(?:therapist|therapy)?|psychologist|dentist|allied health|occupational therapist)\b/i,
  },
  {
    trade: "ndis-plan-management",
    pattern: /\b(ndis plan manag(?:er|ement)|plan manager)\b/i,
  },
  {
    trade: "ndis-coordination",
    pattern: /\b(ndis support coordination|support coordinator|support coordination)\b/i,
  },
  {
    trade: "ndis-allied-health",
    pattern: /\b(ndis (?:allied health|therap(?:y|ist)|occupational therap(?:y|ist)|speech therap(?:y|ist)))\b/i,
  },
  {
    trade: "ndis-support",
    pattern: /\b(ndis|ndis support|disability support worker|ndis worker)\b/i,
  },
  { trade: "care-support", pattern: /\b(aged care|disability support|care worker|support worker)\b/i },
  { trade: "engineering", pattern: /\b(engineer|engineering)\b/i },
  { trade: "architecture-design", pattern: /\b(architect|architecture|draftsperson|building designer)\b/i },
  { trade: "surveying", pattern: /\b(surveyor|surveying)\b/i },
  { trade: "legal-services", pattern: /\b(lawyer|solicitor|barrister|legal service|conveyancer)\b/i },
  { trade: "accounting", pattern: /\b(accountant|accounting|bookkeep(?:er|ing)?|tax agent)\b/i },
  { trade: "consulting", pattern: /\b(consultant|consulting)\b/i },
  { trade: "it-technology", pattern: /\b(it support|software|developer|cyber ?security|technology service)\b/i },
  { trade: "creative-media", pattern: /\b(photographer|graphic designer|copywriter|videographer)\b/i },
  { trade: "cleaning", pattern: /\b(cleaner|cleaning)\b/i },
  { trade: "hospitality", pattern: /\b(caterer|catering|hospitality)\b/i },
  { trade: "transport-logistics", pattern: /\b(courier|removalist|freight|logistics)\b/i },
  { trade: "other-business", pattern: /\b(business listing|my business)\b/i },
  { trade: "other-skill", pattern: /\b(other skill|other profession)\b/i },
  { trade: "plumbing", pattern: /\b(plumb(?:er|ing)?|leak(?:ing)?|tap|mixer|toilet|drain(?:age)?|hot water|pipe|blocked)\b/i },
  { trade: "electrical", pattern: /\b(electric(?:al|ian)?|switchboard|power|wiring|light(?:ing)?|ev charger|circuit|rcd)\b/i },
  { trade: "carpentry", pattern: /\b(carpent(?:er|ry)|deck|door|timber|joinery|framing)\b/i },
  { trade: "landscaping-pools", pattern: /\b(pool|landscape|landscaping|retaining wall|sleeper wall)\b/i },
  { trade: "roofing", pattern: /\b(roof(?:ing)?|gutter|ceiling stain)\b/i },
  { trade: "painting", pattern: /\b(paint(?:er|ing)?|repaint)\b/i },
  { trade: "hvac", pattern: /\b(hvac|air ?con(?:ditioning)?|split system|ducted|heating)\b/i },
  { trade: "solar", pattern: /\b(solar|battery retrofit|inverter)\b/i },
  { trade: "civil", pattern: /\b(excavat|earthwork|driveway|site cut|civil)\b/i },
  { trade: "building", pattern: /\b(renovat(?:e|ion)|extension|builder|building)\b/i },
];

export function detectTrade(text: string): TradeSlug | "" {
  for (const hint of TRADE_HINTS) {
    if (hint.pattern.test(text)) return hint.trade;
  }
  const named = TRADES.find((trade) => text.toLowerCase().includes(trade.name.toLowerCase()));
  return named?.slug ?? "";
}

function mentionsPlace(text: string, place: string): boolean {
  const escaped = place.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(text);
}

export function detectPlace(text: string): { suburb: string; region: string } | null {
  const namedRegions = MARKETS.map((market) => market.region)
    .filter((region) => mentionsPlace(text, region))
    .sort((a, b) => b.length - a.length);
  const suburbMatches = SUBURBS.filter((place) => mentionsPlace(text, place.suburb)).sort(
    (a, b) => b.suburb.length - a.suburb.length,
  );

  if (mentionsPlace(text, "Hamilton")) {
    const nzHint = /\b(waikato|new zealand|\bnz\b)\b/i.test(text);
    const nswHint = /\b(newcastle|nsw|new south wales|charlestown|mayfield)\b/i.test(text);
    if (nzHint && !nswHint) {
      return { suburb: mentionsPlace(text, "Hamilton East") ? "Hamilton East" : "Hamilton", region: "Hamilton" };
    }
    return { suburb: "Hamilton", region: "Newcastle" };
  }

  if (/\bwaikato\b/i.test(text)) {
    return { suburb: "Hamilton", region: "Hamilton" };
  }

  if (namedRegions[0]) {
    const region = namedRegions[0];
    const localSuburb = suburbMatches.find((place) => place.region === region);
    return { suburb: localSuburb?.suburb ?? region, region };
  }

  if (/\b(nsw|new south wales)\b/i.test(text)) {
    const nswMatch = suburbMatches.find((place) =>
      ["Sydney", "Central Coast", "Newcastle", "Wider NSW"].includes(place.region),
    );
    return nswMatch ?? { suburb: "Sydney", region: "Sydney" };
  }

  if (/\b(new zealand|\bnz\b)\b/i.test(text)) {
    return { suburb: "Auckland", region: "Auckland" };
  }

  return suburbMatches[0] ?? null;
}

export function detectUrgency(text: string): JobDraft["urgency"] {
  if (/\b(urgent|asap|emergency|today|tonight)\b/i.test(text)) return "urgent";
  if (/\b(this week|soon|tomorrow)\b/i.test(text)) return "this_week";
  return "flexible";
}
