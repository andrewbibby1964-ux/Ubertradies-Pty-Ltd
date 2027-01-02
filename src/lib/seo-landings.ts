import { TRAINING_SLUGS, WIDER_PROVIDER_SLUGS, tradeName } from "./constants";
import {
  SITE_URL,
  absoluteUrl,
  breadcrumbJsonLd,
  organizationJsonLd,
  pageMetadata,
} from "./seo";

export type SeoTradeLanding = {
  slug: string;
  name: string;
  catalogSlug: string | null;
  extraCatalogSlugs?: readonly string[];
  browsePath: string;
  jobTrade: string;
  summary: string;
};

export type SeoRegionLanding = {
  slug: string;
  name: string;
  kind: "city" | "country" | "worldwide";
  browsePath: string;
  jobRegion: string | null;
  country: string | null;
  summary: string;
};

export const SEO_TRADE_LANDINGS: readonly SeoTradeLanding[] = [
  {
    slug: "plumber",
    name: "Plumber",
    catalogSlug: "plumbing",
    browsePath: "/tradies?trade=plumbing",
    jobTrade: "plumbing",
    summary: "Find plumbing providers for leaks, hot water, drainage, and bathroom fit-offs, or list a lawful plumbing business.",
  },
  {
    slug: "electrician",
    name: "Electrician",
    catalogSlug: "electrical",
    browsePath: "/tradies?trade=electrical",
    jobTrade: "electrical",
    summary: "Find electrical providers for switchboards, lighting, EV chargers, and fault finding, or list a lawful electrical business.",
  },
  {
    slug: "carpenter",
    name: "Carpenter",
    catalogSlug: "carpentry",
    browsePath: "/tradies?trade=carpentry",
    jobTrade: "carpentry",
    summary: "Find carpentry providers for decks, framing, doors, and custom joinery, or list a lawful carpentry business.",
  },
  {
    slug: "builder",
    name: "Builder",
    catalogSlug: "building",
    browsePath: "/tradies?trade=building",
    jobTrade: "building",
    summary: "Find building and construction providers for renovations, extensions, and project coordination, or list a lawful building business.",
  },
  {
    slug: "landscaper",
    name: "Landscaper",
    catalogSlug: "landscaping-pools",
    browsePath: "/tradies?trade=landscaping-pools",
    jobTrade: "landscaping-pools",
    summary: "Find landscaping and pool providers for retaining walls, outdoor structures, and related site work, or list a lawful landscaping business.",
  },
  {
    slug: "painter",
    name: "Painter",
    catalogSlug: "painting",
    browsePath: "/tradies?trade=painting",
    jobTrade: "painting",
    summary: "Find painting providers for interior, exterior, heritage, and commercial finishes, or list a lawful painting business.",
  },
  {
    slug: "roofer",
    name: "Roofer",
    catalogSlug: "roofing",
    browsePath: "/tradies?trade=roofing",
    jobTrade: "roofing",
    summary: "Find roofing providers for repairs, restorations, gutters, and leak tracing, or list a lawful roofing business.",
  },
  {
    slug: "cleaner",
    name: "Cleaner",
    catalogSlug: "cleaning",
    browsePath: "/tradies?trade=cleaning",
    jobTrade: "cleaning",
    summary: "Find cleaning providers for domestic, commercial, and specialist cleaning, or list a lawful cleaning business.",
  },
  {
    slug: "handyman",
    name: "Handyman",
    catalogSlug: "other-skill",
    browsePath: "/tradies?trade=other-skill",
    jobTrade: "other-skill",
    summary: "Find providers listing lawful handyman and general maintenance skills, or register another lawful skill that is not already listed.",
  },
  {
    slug: "concreter",
    name: "Concreter",
    catalogSlug: "civil",
    browsePath: "/tradies?trade=civil",
    jobTrade: "civil",
    summary: "Find civil and earthworks providers for driveways, site cuts, drainage, and related concrete work, or list a lawful civil business.",
  },
  {
    slug: "tiler",
    name: "Tiler",
    catalogSlug: "other-skill",
    extraCatalogSlugs: ["building"],
    browsePath: "/tradies?trade=other-skill",
    jobTrade: "other-skill",
    summary: "Find providers listing lawful tiling and related finishing skills, or post tiling work under Other Skills or Building & Construction.",
  },
  {
    slug: "air-conditioning-solar",
    name: "Air Conditioning & Solar",
    catalogSlug: "hvac",
    extraCatalogSlugs: ["solar"],
    browsePath: "/tradies?trade=hvac",
    jobTrade: "hvac",
    summary: "Find HVAC and solar providers for split systems, ducted air, solar PV, batteries, and related energy work.",
  },
  {
    slug: "gardener",
    name: "Gardener",
    catalogSlug: "landscaping-pools",
    browsePath: "/tradies?trade=landscaping-pools",
    jobTrade: "landscaping-pools",
    summary: "Find gardening and landscaping providers for outdoor maintenance and related site work, or list a lawful gardening business.",
  },
  {
    slug: "mechanic",
    name: "Mechanic",
    catalogSlug: "mechanics",
    browsePath: "/tradies?trade=mechanics",
    jobTrade: "mechanics",
    summary: "Find mechanics for vehicle, plant, and equipment servicing and repair, or list a lawful mechanical business.",
  },
  {
    slug: "labourer",
    name: "Labourer",
    catalogSlug: "general-labour",
    browsePath: "/tradies?trade=general-labour",
    jobTrade: "general-labour",
    summary: "Find general labourers, site hands, and trade assistants for lawful site work, or register for labour work.",
  },
  {
    slug: "professionals",
    name: "Professionals",
    catalogSlug: null,
    extraCatalogSlugs: WIDER_PROVIDER_SLUGS,
    browsePath: "/categories#professional",
    jobTrade: "legal-services",
    summary: "Find licensed professionals and specialists, including legal, accounting, engineering, health, insurance, and finance listings.",
  },
  {
    slug: "training",
    name: "Training",
    catalogSlug: null,
    extraCatalogSlugs: TRAINING_SLUGS,
    browsePath: "/categories#training",
    jobTrade: "trade-education",
    summary: "Find educators, trainers, tutors, and RTOs listing lawful training and education services.",
  },
] as const;

export const SEO_REGION_LANDINGS: readonly SeoRegionLanding[] = [
  {
    slug: "sydney",
    name: "Sydney",
    kind: "city",
    browsePath: "/tradies?region=Sydney",
    jobRegion: "Sydney",
    country: "Australia",
    summary: "Post local jobs or find listed providers for lawful work in Sydney.",
  },
  {
    slug: "central-coast",
    name: "Central Coast",
    kind: "city",
    browsePath: "/tradies?region=Central+Coast",
    jobRegion: "Central Coast",
    country: "Australia",
    summary: "Post local jobs or find listed providers for lawful work on the Central Coast.",
  },
  {
    slug: "newcastle",
    name: "Newcastle",
    kind: "city",
    browsePath: "/tradies?region=Newcastle",
    jobRegion: "Newcastle",
    country: "Australia",
    summary: "Post local jobs or find listed providers for lawful work in Newcastle and the Hunter.",
  },
  {
    slug: "australia",
    name: "Australia",
    kind: "country",
    browsePath: "/tradies?country=Australia",
    jobRegion: "Sydney",
    country: "Australia",
    summary: "Post jobs or find listed providers for lawful work across Australia.",
  },
  {
    slug: "new-zealand",
    name: "New Zealand",
    kind: "country",
    browsePath: "/tradies?country=New+Zealand",
    jobRegion: "Auckland",
    country: "New Zealand",
    summary:
      "Post jobs or find listed providers for lawful work in New Zealand, including Auckland, Wellington, and Christchurch. Confirm local licences with the responsible authority.",
  },
  {
    slug: "united-kingdom",
    name: "United Kingdom",
    kind: "country",
    browsePath: "/tradies?country=United+Kingdom",
    jobRegion: "London",
    country: "United Kingdom",
    summary:
      "Post jobs or find listed providers for lawful work in the United Kingdom, including London, Manchester, and Birmingham. Check Gas Safe, electrical, and building rules for the job location.",
  },
  {
    slug: "united-states",
    name: "United States",
    kind: "country",
    browsePath: "/tradies?country=United+States",
    jobRegion: "New York",
    country: "United States",
    summary:
      "Post jobs or find listed providers for lawful work in the United States, including New York and Los Angeles. Trade licensing is state and local.",
  },
  {
    slug: "canada",
    name: "Canada",
    kind: "country",
    browsePath: "/tradies?country=Canada",
    jobRegion: "Toronto",
    country: "Canada",
    summary:
      "Post jobs or find listed providers for lawful work in Canada, including Toronto and Vancouver. Trade rules are provincial or territorial.",
  },
  {
    slug: "singapore",
    name: "Singapore",
    kind: "country",
    browsePath: "/tradies?country=Singapore",
    jobRegion: "Singapore",
    country: "Singapore",
    summary:
      "Post jobs or find listed providers for lawful work in Singapore. Confirm local licences and work-pass rules with the responsible authority.",
  },
  {
    slug: "worldwide",
    name: "Worldwide",
    kind: "worldwide",
    browsePath: "/tradies?region=Worldwide",
    jobRegion: "Worldwide",
    country: null,
    summary: "Post international or cross-border jobs, or find listed providers for lawful work worldwide.",
  },
] as const;

export const SEO_TRADE_SLUGS = SEO_TRADE_LANDINGS.map((item) => item.slug);
export const SEO_REGION_SLUGS = SEO_REGION_LANDINGS.map((item) => item.slug);

export const SEO_LANDING_PATHS = [
  "/trades",
  "/regions",
  "/promote",
  ...SEO_TRADE_LANDINGS.map((item) => `/trades/${item.slug}`),
  ...SEO_REGION_LANDINGS.map((item) => `/regions/${item.slug}`),
] as const;

export function seoTradeLanding(slug: string): SeoTradeLanding | undefined {
  return SEO_TRADE_LANDINGS.find((item) => item.slug === slug);
}

export function seoRegionLanding(slug: string): SeoRegionLanding | undefined {
  return SEO_REGION_LANDINGS.find((item) => item.slug === slug);
}

export function seoTradePath(slug: string): string {
  return `/trades/${slug}`;
}

export function seoRegionPath(slug: string): string {
  return `/regions/${slug}`;
}

export function catalogSlugToSeoTrade(catalogSlug: string): SeoTradeLanding | undefined {
  return SEO_TRADE_LANDINGS.find(
    (item) => item.catalogSlug === catalogSlug || item.extraCatalogSlugs?.includes(catalogSlug),
  );
}

export function jobPostPath(options: { trade?: string | null; specialty?: string | null; region?: string | null }): string {
  const params = new URLSearchParams();
  if (options.trade) params.set("trade", options.trade);
  if (options.specialty) params.set("specialty", options.specialty);
  if (options.region) params.set("region", options.region);
  const query = params.toString();
  return query ? `/jobs/new?${query}` : "/jobs/new";
}

export function tradeLandingTitle(landing: SeoTradeLanding): string {
  return `${landing.name} jobs and providers`;
}

export function tradeLandingDescription(landing: SeoTradeLanding): string {
  const base = `Post a job for free. ${landing.name} jobs and providers in every city and region.`;
  const withSummary = `${base} ${landing.summary}`;
  return withSummary.length <= 160 ? withSummary : base;
}

export function regionLandingTitle(landing: SeoRegionLanding): string {
  return `${landing.name} trades, labour, and professional services`;
}

export function regionLandingDescription(landing: SeoRegionLanding): string {
  const full = `Post a job. ${landing.name} trades and services. ${landing.summary} Ubertradies is open worldwide.`;
  if (full.length <= 160) return full;
  return `${landing.name} trades, labour, and professional services. Post a job or find a provider.`;
}

export function tradeLandingMetadata(landing: SeoTradeLanding) {
  return pageMetadata({
    title: tradeLandingTitle(landing),
    description: tradeLandingDescription(landing),
    path: seoTradePath(landing.slug),
  });
}

export function regionLandingMetadata(landing: SeoRegionLanding, locale?: string | null) {
  return pageMetadata({
    title: regionLandingTitle(landing),
    description: regionLandingDescription(landing),
    path: seoRegionPath(landing.slug),
    locale,
  });
}

function serviceJsonLd(input: {
  name: string;
  description: string;
  path: string;
  areaServed: string | string[];
  serviceType: string;
}) {
  return {
    "@type": "Service",
    "@id": `${absoluteUrl(input.path)}#service`,
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    serviceType: input.serviceType,
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: input.areaServed,
    brand: "Ubertradies",
  };
}

export function tradeLandingJsonLd(landing: SeoTradeLanding) {
  const path = seoTradePath(landing.slug);
  const catalogName = landing.catalogSlug ? tradeName(landing.catalogSlug) : landing.name;
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(),
      serviceJsonLd({
        name: `${landing.name} marketplace listing on Ubertradies`,
        description: tradeLandingDescription(landing),
        path,
        areaServed: ["Worldwide", "Australia"],
        serviceType: catalogName,
      }),
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Trades", path: "/trades" },
        { name: landing.name, path },
      ]),
    ],
  };
}

export function regionLandingJsonLd(landing: SeoRegionLanding) {
  const path = seoRegionPath(landing.slug);
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(),
      serviceJsonLd({
        name: `Ubertradies in ${landing.name}`,
        description: regionLandingDescription(landing),
        path,
        areaServed: landing.kind === "worldwide" ? ["Worldwide"] : [landing.name],
        serviceType: "Local and international trades, labour, training and professional services marketplace",
      }),
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Regions", path: "/regions" },
        { name: landing.name, path },
      ]),
    ],
  };
}
