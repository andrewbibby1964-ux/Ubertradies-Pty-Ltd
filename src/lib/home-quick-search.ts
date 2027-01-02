import { LIVE_COUNTRIES, MARKETS, TRADES, isRegion, isTradeSlug, tradeName } from "./constants";
import { SPECIALTIES, searchSpecialties, specialtyBySlug } from "./specialties";
import { extractLocation, extractTrade } from "./voice/intent-router";
import { foldUtterance } from "./voice/normalize";

const SUBURB_REGIONS: Record<string, string> = {
  "surry hills": "Sydney",
  camperdown: "Sydney",
  newtown: "Sydney",
  parramatta: "Sydney",
  marrickville: "Sydney",
  chatswood: "Sydney",
  penrith: "Sydney",
  "dee why": "Sydney",
  bondi: "Sydney",
  terrigal: "Central Coast",
  gosford: "Central Coast",
  wyong: "Central Coast",
  charlestown: "Newcastle",
  hamilton: "Newcastle",
  mayfield: "Newcastle",
  wollongong: "Wider NSW",
  brunswick: "Melbourne",
  "west end": "Brisbane",
  fremantle: "Perth",
  norwood: "Adelaide",
  ponsonby: "Auckland",
  "grey lynn": "Auckland",
  hackney: "London",
  peckham: "London",
  "tiong bahru": "Singapore",
  katong: "Singapore",
  jumeirah: "Dubai",
  jlt: "Dubai",
  "te aro": "Wellington",
  ancoats: "Manchester",
  southport: "Gold Coast",
  braddon: "Canberra",
  "battery point": "Hobart",
  "stuart park": "Darwin",
  riccarton: "Christchurch",
  "hamilton east": "Hamilton",
  frankton: "Hamilton",
  "mount maunganui": "Tauranga",
  "frankton queenstown": "Queenstown",
  "north dunedin": "Dunedin",
  waikato: "Hamilton",
  digbeth: "Birmingham",
  "queen west": "Toronto",
  kitsilano: "Vancouver",
  brooklyn: "New York",
  "silver lake": "Los Angeles",
  "wan chai": "Hong Kong",
};

const AU_POSTCODES: Record<string, { suburb: string; region: string }> = {
  "0800": { suburb: "Darwin", region: "Darwin" },
  "0820": { suburb: "Stuart Park", region: "Darwin" },
  "2000": { suburb: "Sydney", region: "Sydney" },
  "2010": { suburb: "Surry Hills", region: "Sydney" },
  "2026": { suburb: "Bondi", region: "Sydney" },
  "2042": { suburb: "Newtown", region: "Sydney" },
  "2050": { suburb: "Camperdown", region: "Sydney" },
  "2067": { suburb: "Chatswood", region: "Sydney" },
  "2095": { suburb: "Dee Why", region: "Sydney" },
  "2150": { suburb: "Parramatta", region: "Sydney" },
  "2204": { suburb: "Marrickville", region: "Sydney" },
  "2250": { suburb: "Gosford", region: "Central Coast" },
  "2259": { suburb: "Wyong", region: "Central Coast" },
  "2261": { suburb: "Terrigal", region: "Central Coast" },
  "2290": { suburb: "Charlestown", region: "Newcastle" },
  "2300": { suburb: "Newcastle", region: "Newcastle" },
  "2303": { suburb: "Hamilton", region: "Newcastle" },
  "2500": { suburb: "Wollongong", region: "Wider NSW" },
  "2600": { suburb: "Canberra", region: "Canberra" },
  "2612": { suburb: "Braddon", region: "Canberra" },
  "2750": { suburb: "Penrith", region: "Sydney" },
  "3000": { suburb: "Melbourne", region: "Melbourne" },
  "3056": { suburb: "Brunswick", region: "Melbourne" },
  "4000": { suburb: "Brisbane", region: "Brisbane" },
  "4101": { suburb: "West End", region: "Brisbane" },
  "4215": { suburb: "Southport", region: "Gold Coast" },
  "4217": { suburb: "Gold Coast", region: "Gold Coast" },
  "5000": { suburb: "Adelaide", region: "Adelaide" },
  "5067": { suburb: "Norwood", region: "Adelaide" },
  "6000": { suburb: "Perth", region: "Perth" },
  "6160": { suburb: "Fremantle", region: "Perth" },
  "7000": { suburb: "Hobart", region: "Hobart" },
  "7004": { suburb: "Battery Point", region: "Hobart" },
};

export type HomeQuickSearchInput = {
  trade?: string;
  location?: string;
};

export type HomeQuickSearchTarget = {
  trade: string;
  region: string;
  suburb: string;
  q: string;
  href: string;
};

function titleCaseLocation(value: string): string {
  return value
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function resolveTradeSlug(raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  if (isTradeSlug(value)) return value;
  const folded = foldUtterance(value);
  const named = TRADES.find((trade) => foldUtterance(trade.name) === folded || foldUtterance(trade.slug) === folded);
  if (named) return named.slug;
  const specialty = specialtyBySlug(value) ?? SPECIALTIES.find((item) => foldUtterance(item.name) === folded);
  if (specialty) return specialty.parentCategory;
  const aliased = extractTrade(value);
  if (aliased) return aliased;
  const matches = searchSpecialties(value);
  if (matches.length === 1) return matches[0].parentCategory;
  const exactKeyword = matches.find((item) => item.keywords.some((keyword) => foldUtterance(keyword) === folded));
  if (exactKeyword) return exactKeyword.parentCategory;
  return "";
}

export function resolveQuickSearchLocation(raw: string): { region: string; suburb: string; country: string } {
  const value = raw.trim();
  if (!value) return { region: "", suburb: "", country: "" };
  const postcode = value.replace(/\s+/g, "");
  if (/^\d{4}$/.test(postcode) && AU_POSTCODES[postcode]) {
    return { ...AU_POSTCODES[postcode], country: "Australia" };
  }
  const titled = titleCaseLocation(value);
  const folded = foldUtterance(value);
  const country = LIVE_COUNTRIES.find((item) => foldUtterance(item) === folded);
  if (country) return { region: "", suburb: "", country };
  if (isRegion(titled)) return { region: titled, suburb: "", country: "" };
  const market = MARKETS.find((item) => foldUtterance(item.region) === folded);
  if (market) return { region: market.region, suburb: "", country: "" };
  const extracted = extractLocation(value);
  if (extracted) return { region: extracted, suburb: "", country: "" };
  const mappedRegion = SUBURB_REGIONS[folded];
  if (mappedRegion) return { region: mappedRegion, suburb: titled, country: "" };
  return { region: "", suburb: titled, country: "" };
}

export function homeQuickSearchTarget(input: HomeQuickSearchInput): HomeQuickSearchTarget {
  const tradeText = (input.trade ?? "").trim();
  const locationText = (input.location ?? "").trim();
  const trade = resolveTradeSlug(tradeText);
  const location = resolveQuickSearchLocation(locationText);
  const q = trade ? "" : tradeText;
  const params = new URLSearchParams();
  if (trade) params.set("trade", trade);
  if (location.country) params.set("country", location.country);
  if (location.region) params.set("region", location.region);
  if (location.suburb) params.set("suburb", location.suburb);
  if (q) params.set("q", q);
  if (!trade && !q && locationText && !location.region && !location.suburb && !location.country) {
    params.set("q", locationText);
  }
  const query = params.toString();
  return {
    trade,
    region: location.region,
    suburb: location.suburb,
    q,
    href: query ? `/tradies?${query}` : "/tradies",
  };
}

export function homeQuickSearchTradeLabel(slug: string): string {
  return slug ? tradeName(slug) : "";
}
