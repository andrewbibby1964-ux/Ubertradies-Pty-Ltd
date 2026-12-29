import { pageMetadata, truncateDescription } from "./seo";

export const LOCAL_TRADE_SLUGS = ["plumber", "electrician", "carpenter", "builder", "painter", "landscaper"] as const;
export const LOCAL_PLACE_SLUGS = ["sydney", "central-coast", "newcastle"] as const;

export type LocalTradeSlug = (typeof LOCAL_TRADE_SLUGS)[number];
export type LocalPlaceSlug = (typeof LOCAL_PLACE_SLUGS)[number];

export type LocalLanding = {
  trade: LocalTradeSlug;
  place: LocalPlaceSlug;
  tradeName: string;
  placeName: string;
  catalogSlug: string;
  region: string;
  title: string;
  description: string;
  intro: string;
  licensing: string;
  commonWork: string;
  postJob: string;
  officialLabel: string;
  officialHref: string;
};

const TRADE_META: Record<
  LocalTradeSlug,
  { tradeName: string; catalogSlug: string; officialLabel: string; officialHref: string }
> = {
  plumber: {
    tradeName: "Plumber",
    catalogSlug: "plumbing",
    officialLabel: "NSW plumbing, draining and gasfitting",
    officialHref:
      "https://www.nsw.gov.au/business-and-economy/licences-and-credentials/building-and-trade-licences-and-registrations/plumbing-draining-and-gasfitting",
  },
  electrician: {
    tradeName: "Electrician",
    catalogSlug: "electrical",
    officialLabel: "NSW electrical and specialist trade licences",
    officialHref:
      "https://www.nsw.gov.au/business-and-economy/licences-and-credentials/building-and-trade-licences-and-registrations/categories-of-work",
  },
  carpenter: {
    tradeName: "Carpenter",
    catalogSlug: "carpentry",
    officialLabel: "icare HBCF",
    officialHref: "https://www.icare.nsw.gov.au/Builders-and-homeowners/Builders-and-distributors/Do-I-need-HBCF",
  },
  builder: {
    tradeName: "Builder",
    catalogSlug: "building",
    officialLabel: "Verify NSW contractor licences",
    officialHref: "https://www.nsw.gov.au/departments-and-agencies/building-commission",
  },
  painter: {
    tradeName: "Painter",
    catalogSlug: "painting",
    officialLabel: "NSW Fair Trading",
    officialHref: "https://www.nsw.gov.au/departments-and-agencies/fair-trading",
  },
  landscaper: {
    tradeName: "Landscaper",
    catalogSlug: "landscaping-pools",
    officialLabel: "icare HBCF",
    officialHref: "https://www.icare.nsw.gov.au/Builders-and-homeowners/Builders-and-distributors/Do-I-need-HBCF",
  },
};

const PLACE_META: Record<LocalPlaceSlug, { placeName: string; region: string }> = {
  sydney: { placeName: "Sydney", region: "Sydney" },
  "central-coast": { placeName: "Central Coast", region: "Central Coast" },
  newcastle: { placeName: "Newcastle", region: "Newcastle" },
};

const PLACE_WORK: Record<LocalPlaceSlug, Record<LocalTradeSlug, string>> = {
  sydney: {
    plumber:
      "Sydney plumbing jobs often involve apartment risers, older terracotta or copper pipework, hot-water replacements in terraces, blocked drains after heavy rain, and bathroom or laundry fit-offs in renovations.",
    electrician:
      "Sydney electrical work commonly includes switchboard upgrades in older houses, apartment lighting and power, EV charger installs, smoke-alarm compliance, and fault finding after storms.",
    carpenter:
      "Sydney carpentry often covers deck repairs, door and window adjustments in older housing, built-in storage, and framing for renovations in terraces and apartments.",
    builder:
      "Sydney building work commonly includes terrace and apartment renovations, extensions, waterproofing follow-up, and coordination of licensed trades on occupied sites.",
    painter:
      "Sydney painting jobs often include interior refreshes in apartments, exterior weatherboard or render, heritage streetscapes, and commercial tenancy make-goods.",
    landscaper:
      "Sydney landscaping often includes courtyard drainage, retaining walls on sloping blocks, pool surrounds, and outdoor living areas in suburban lots.",
  },
  "central-coast": {
    plumber:
      "Central Coast plumbing often involves coastal corrosion, rainwater tanks, septic or sewer connections in some suburbs, hot-water systems, and storm-related leaks around Gosford, Terrigal, and Wyong.",
    electrician:
      "Central Coast electrical work commonly includes storm damage checks, switchboard upgrades, outdoor lighting, solar-related switchboard work, and holiday-home power faults.",
    carpenter:
      "Central Coast carpentry often covers decks exposed to coastal weather, pergolas, door and window repairs after humidity, and renovation framing.",
    builder:
      "Central Coast building work commonly includes renovations, decks and outdoor structures, and residential repairs after weather events.",
    painter:
      "Central Coast painting often includes exterior coatings that handle salt air, interior refreshes for rentals, and weatherboard or fibro homes.",
    landscaper:
      "Central Coast landscaping often includes drainage on sloping coastal blocks, retaining walls, lawn repair, and pool or outdoor entertaining areas.",
  },
  newcastle: {
    plumber:
      "Newcastle and Hunter plumbing often involves older housing stock, hot-water replacements, drainage after heavy rain, and bathroom renovations in suburbs such as Hamilton and Charlestown.",
    electrician:
      "Newcastle electrical work commonly includes switchboard upgrades, lighting, fault finding, and power for renovations in established suburbs.",
    carpenter:
      "Newcastle carpentry often covers decks, fencing repairs, renovation framing, and door or window work in older homes.",
    builder:
      "Newcastle building work commonly includes renovations, extensions, and coordination of licensed trades on residential sites.",
    painter:
      "Newcastle painting often includes interior refreshes, exterior coatings on weatherboard or brick, and rental or commercial make-goods.",
    landscaper:
      "Newcastle landscaping often includes drainage, retaining walls, lawn and garden rebuilds, and outdoor areas around houses and townhouses.",
  },
};

const TRADE_LICENSING: Record<LocalTradeSlug, string> = {
  plumber:
    "In NSW, plumbing, draining, and gasfitting need a current licence or certificate for the category of work. Ask for the licence number and check it on the NSW register before work starts. Uber Tradies does not verify that register automatically.",
  electrician:
    "Electrical work in NSW is licensed specialist work. The licence class must cover the job. Check the NSW electrical licence register and ask for public liability details. Uber Tradies does not claim automatic government verification.",
  carpenter:
    "Carpentry can need a contractor licence when the work is residential building work. NSW Home Building Compensation cover applies to most residential jobs over $20,000. Check the licence and any HBCF certificate yourself.",
  builder:
    "Residential building work in NSW over the local threshold needs a contractor licence. Most residential jobs over $20,000 also need Home Building Compensation cover. Check the builder licence and HBCF certificate before work or payment.",
  painter:
    "Painting may sit with other licensed building work when it is part of a larger residential contract. Ask for ABN, insurance, and any required contractor licence, then confirm those details independently.",
  landscaper:
    "Pool, retaining-wall, and structural landscape work can need a building licence and HBCF when the NSW residential contract is over $20,000. Check the contractor licence and insurance before work starts.",
};

function buildLanding(trade: LocalTradeSlug, place: LocalPlaceSlug): LocalLanding {
  const tradeMeta = TRADE_META[trade];
  const placeMeta = PLACE_META[place];
  const title = `${tradeMeta.tradeName}s in ${placeMeta.placeName}`;
  const description = truncateDescription(
    `Find ${tradeMeta.tradeName.toLowerCase()}s in ${placeMeta.placeName} or post a job. Check NSW licences independently. Uber Tradies is open worldwide.`,
    170,
  );
  return {
    trade,
    place,
    tradeName: tradeMeta.tradeName,
    placeName: placeMeta.placeName,
    catalogSlug: tradeMeta.catalogSlug,
    region: placeMeta.region,
    title,
    description,
    intro: `Use this page to look for listed ${tradeMeta.tradeName.toLowerCase()}s covering ${placeMeta.placeName}, or to post a lawful job for that work. Public listings show real registered providers only.`,
    licensing: TRADE_LICENSING[trade],
    commonWork: PLACE_WORK[place][trade],
    postJob: `Post a job with the suburb, timing, and a short description of the work. Providers can then quote. Job payments stay between you and the provider. Uber Tradies is not a party to the work contract.`,
    officialLabel: tradeMeta.officialLabel,
    officialHref: tradeMeta.officialHref,
  };
}

export const LOCAL_LANDINGS: readonly LocalLanding[] = LOCAL_TRADE_SLUGS.flatMap((trade) =>
  LOCAL_PLACE_SLUGS.map((place) => buildLanding(trade, place)),
);

export function localLandingPath(trade: string, place: string): string {
  return `/trades/${trade}/${place}`;
}

export function localLanding(trade: string, place: string): LocalLanding | undefined {
  return LOCAL_LANDINGS.find((item) => item.trade === trade && item.place === place);
}

export function localLandingMetadata(landing: LocalLanding) {
  return pageMetadata({
    title: landing.title,
    description: landing.description,
    path: localLandingPath(landing.trade, landing.place),
  });
}
