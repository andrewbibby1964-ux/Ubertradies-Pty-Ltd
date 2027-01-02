import { pageMetadata, truncateDescription } from "./seo";

export const LOCAL_TRADE_SLUGS = ["plumber", "electrician", "carpenter", "builder", "painter", "landscaper"] as const;
export const LOCAL_PLACE_SLUGS = ["sydney", "central-coast", "newcastle", "brisbane", "melbourne"] as const;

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
  brisbane: { placeName: "Brisbane", region: "Brisbane" },
  melbourne: { placeName: "Melbourne", region: "Melbourne" },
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
  brisbane: {
    plumber:
      "Brisbane plumbing jobs often involve storm-season drainage, hot-water replacements, bathroom renovations, and leak repairs in Queenslander and apartment buildings.",
    electrician:
      "Brisbane electrical work commonly includes switchboard upgrades, air-conditioning circuits, lighting, and fault finding in homes and small commercial sites.",
    carpenter:
      "Brisbane carpentry often covers decks, renovation framing, doors, and repairs after humid weather in houses and townhouses.",
    builder:
      "Brisbane building jobs often involve Queenslander renovations, extensions on sloping blocks, and coordination of licensed trades after storm damage. Residential building work is regulated through the QBCC.",
    painter:
      "Brisbane painting often includes exterior coatings that handle sun and humidity, interior refreshes, and rental or commercial make-goods.",
    landscaper:
      "Brisbane landscaping often includes drainage on sloping blocks, retaining walls, lawn repair, and outdoor entertaining areas.",
  },
  melbourne: {
    plumber:
      "Melbourne plumbing jobs often involve older pipework, hot-water replacements, blocked drains after heavy rain, and bathroom or laundry fit-offs.",
    electrician:
      "Melbourne electrical work commonly includes switchboard upgrades, lighting, heating circuits, and fault finding in houses and apartments.",
    carpenter:
      "Melbourne carpentry often covers decks, renovation framing, doors, windows, and repairs in weatherboard and brick homes.",
    builder:
      "Melbourne building work commonly includes renovations, extensions, and coordination of licensed trades. Domestic building work is regulated in Victoria.",
    painter:
      "Melbourne painting often includes interior refreshes, exterior coatings on weatherboard or brick, and rental make-goods.",
    landscaper:
      "Melbourne landscaping often includes drainage on clay soils, retaining walls on sloping suburban blocks, lawn repair after dry summers, and outdoor areas around weatherboard and brick homes.",
  },
};

const TRADE_LICENSING: Record<LocalTradeSlug, string> = {
  plumber:
    "In NSW, plumbing, draining, and gasfitting need a current licence or certificate for the category of work. Ask for the licence number and check it on the NSW register before work starts. Ubertradies does not verify that register automatically.",
  electrician:
    "Electrical work in NSW is licensed specialist work. The licence class must cover the job. Check the NSW electrical licence register and ask for public liability details. Ubertradies does not claim automatic government verification.",
  carpenter:
    "Carpentry can need a contractor licence when the work is residential building work. NSW Home Building Compensation cover applies to most residential jobs over $20,000. Check the licence and any HBCF certificate yourself.",
  builder:
    "Residential building work in NSW over the local threshold needs a contractor licence. Most residential jobs over $20,000 also need Home Building Compensation cover. Check the builder licence and HBCF certificate before work or payment.",
  painter:
    "Painting may sit with other licensed building work when it is part of a larger residential contract. Ask for ABN, insurance, and any required contractor licence, then confirm those details independently.",
  landscaper:
    "Pool, retaining-wall, and structural landscape work can need a building licence and HBCF when the NSW residential contract is over $20,000. Check the contractor licence and insurance before work starts.",
};

const PLACE_AUTHORITY: Record<LocalPlaceSlug, { licenceNote: string; officialLabel: string; officialHref: string }> = {
  sydney: {
    licenceNote: "Check NSW licences independently.",
    officialLabel: "",
    officialHref: "",
  },
  "central-coast": {
    licenceNote: "Check NSW licences independently.",
    officialLabel: "",
    officialHref: "",
  },
  newcastle: {
    licenceNote: "Check NSW licences independently.",
    officialLabel: "",
    officialHref: "",
  },
  brisbane: {
    licenceNote: "Check QBCC and other Queensland licences independently.",
    officialLabel: "QBCC licence search",
    officialHref: "https://www.qbcc.qld.gov.au/",
  },
  melbourne: {
    licenceNote: "Check the Building and Plumbing Commission and other Victorian registrations independently.",
    officialLabel: "Building and Plumbing Commission",
    officialHref: "https://www.bpc.vic.gov.au/",
  },
};

function placeLicensing(trade: LocalTradeSlug, place: LocalPlaceSlug): string {
  if (place === "brisbane") {
    if (trade === "builder") {
      return "Residential building work in Queensland is regulated by the Queensland Building and Construction Commission (QBCC). Ask for the QBCC licence number and check it on the official register before work or payment. Ubertradies does not verify that register automatically.";
    }
    if (trade === "electrician") {
      return "Electrical work in Queensland needs the correct electrical licence. Check the official register and ask for insurance details. Ubertradies does not claim automatic government verification.";
    }
    if (trade === "plumber") {
      return "Plumbing and drainage work in Queensland needs the correct licence. Ask for the licence number and check it independently before work starts.";
    }
    return "Ask for the ABN, insurance, and any Queensland licence that applies to the work, then confirm those details on the official register. Ubertradies does not verify registers automatically.";
  }
  if (place === "melbourne") {
    if (trade === "builder") {
      return "Domestic building work in Victoria is regulated by the Building and Plumbing Commission, which took over the public role of the Victorian Building Authority on 1 July 2025. Ask for the registration details and check them before work or payment. Ubertradies does not verify that register automatically.";
    }
    if (trade === "electrician") {
      return "Electrical work in Victoria needs the correct electrical licence. Check Energy Safe Victoria or the relevant official register and ask for insurance details.";
    }
    if (trade === "plumber") {
      return "Plumbing work in Victoria needs the correct plumbing licence or registration. Ask for the licence number and check it independently before work starts.";
    }
    return "Ask for the ABN, insurance, and any Victorian registration that applies to the work, then confirm those details independently. Ubertradies does not verify registers automatically.";
  }
  return TRADE_LICENSING[trade];
}

function buildLanding(trade: LocalTradeSlug, place: LocalPlaceSlug): LocalLanding {
  const tradeMeta = TRADE_META[trade];
  const placeMeta = PLACE_META[place];
  const authority = PLACE_AUTHORITY[place];
  const title = `${tradeMeta.tradeName}s in ${placeMeta.placeName}`;
  const localDescription = `Find ${tradeMeta.tradeName.toLowerCase()}s in ${placeMeta.placeName} or post a job. ${authority.licenceNote}`;
  const fullDescription = `${localDescription} Ubertradies is open worldwide.`;
  const description =
    fullDescription.length <= 160
      ? fullDescription
      : localDescription.length <= 160
        ? localDescription
        : truncateDescription(localDescription, 160);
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
    licensing: placeLicensing(trade, place),
    commonWork: PLACE_WORK[place][trade],
    postJob: `Post a job with the suburb, timing, and a short description of the work. Providers can then quote. Job payments stay between you and the provider. Ubertradies is not a party to the work contract.`,
    officialLabel: authority.officialLabel || tradeMeta.officialLabel,
    officialHref: authority.officialHref || tradeMeta.officialHref,
  };
}

const NSW_PLACES = ["sydney", "central-coast", "newcastle"] as const;

const EXTRA_LANDINGS: readonly LocalLanding[] = [
  {
    trade: "builder",
    place: "sydney",
    tradeName: "Pool builder",
    placeName: "NSW",
    catalogSlug: "landscaping-pools",
    region: "Sydney",
    title: "Pool builders in NSW",
    description:
      "Find listed pool builders covering NSW, or post a lawful pool job. Public listings show real registered providers only.",
    intro:
      "Use this page to look for listed pool and landscaping providers covering New South Wales, starting with Sydney listings, or to post a lawful job for that work. Public listings show real registered providers only.",
    licensing:
      "Pool building in NSW can need the correct contractor licence and, for residential work over the HBCF threshold, home building compensation cover. Check the official NSW register before work starts. Ubertradies does not verify that register automatically.",
    commonWork:
      "NSW pool jobs commonly include new pool builds, renovations, equipment replacement, fencing coordination, and leak finding after wet weather.",
    postJob:
      "Post a job with the suburb, timing, and a short description of the work. Providers can then quote. Job payments stay between you and the provider. Ubertradies is not a party to the work contract.",
    officialLabel: "Verify NSW contractor licences",
    officialHref: "https://www.nsw.gov.au/departments-and-agencies/building-commission",
  },
  {
    trade: "builder",
    place: "melbourne",
    tradeName: "Commercial contractor",
    placeName: "Melbourne",
    catalogSlug: "building",
    region: "Melbourne",
    title: "Commercial contractors in Melbourne",
    description:
      "Find listed commercial contractors covering Melbourne, or post a lawful commercial job. Public listings show real registered providers only.",
    intro:
      "Use this page to look for listed building and commercial contractors covering Melbourne, or to post a lawful commercial job. Public listings show real registered providers only.",
    licensing:
      "Commercial building work in Victoria still needs the right registration or licence for the work. Ask for those details and check the official register. Ubertradies does not verify that register automatically.",
    commonWork:
      "Melbourne commercial jobs commonly include office fit-outs, shopfront repairs, make-good works, and maintenance for strata or business premises.",
    postJob:
      "Post a job with the suburb, timing, and a short description of the work. Providers can then quote. Job payments stay between you and the provider. Ubertradies is not a party to the work contract.",
    officialLabel: "Building and Plumbing Commission",
    officialHref: "https://www.bpc.vic.gov.au/",
  },
];

export const LOCAL_LANDINGS: readonly LocalLanding[] = [
  ...LOCAL_TRADE_SLUGS.flatMap((trade) => NSW_PLACES.map((place) => buildLanding(trade, place))),
  buildLanding("builder", "brisbane"),
  buildLanding("landscaper", "melbourne"),
  ...EXTRA_LANDINGS,
];

export function localLandingPath(trade: string, place: string): string {
  return `/trades/${trade}/${place}`;
}

export function localLanding(trade: string, place: string): LocalLanding | undefined {
  if (trade === "pool-builder" && place === "nsw") {
    return LOCAL_LANDINGS.find((item) => item.title === "Pool builders in NSW");
  }
  if (trade === "commercial" && place === "melbourne") {
    return LOCAL_LANDINGS.find((item) => item.title === "Commercial contractors in Melbourne");
  }
  return LOCAL_LANDINGS.find((item) => item.trade === trade && item.place === place && !item.title.startsWith("Pool ") && !item.title.startsWith("Commercial "));
}

export function localLandingPathFor(landing: LocalLanding): string {
  if (landing.title === "Pool builders in NSW") return "/trades/pool-builder/nsw";
  if (landing.title === "Commercial contractors in Melbourne") return "/trades/commercial/melbourne";
  return localLandingPath(landing.trade, landing.place);
}

export function localLandingMetadata(landing: LocalLanding, index = true) {
  return pageMetadata({
    title: landing.title,
    description: landing.description,
    path: localLandingPathFor(landing),
    index,
  });
}
