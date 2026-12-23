import type { Metadata } from "next";
import { OPERATOR } from "./entity";

export const SITE_URL = "https://ubertradies.site";
export const SITE_NAME = "Uber Tradies";
export const SITE_LAST_MODIFIED = "2026-12-23";

export const HOME_TITLE =
  "Uber Tradies — local and international marketplace for trades, labour, training and professional services";
export const HOME_DESCRIPTION =
  "Uber Tradies is a pathway and a guide, and the local and international marketplace for trades, labour, training and professional services, operated by UBERTRADIES PTY LTD (ABN 72 702 459 256). Find local providers in every city and region, or post international and cross-border work worldwide. Providers self-declare credentials. Stripe Checkout collects platform credits. Job settlements stay off-platform.";

export const PUBLIC_SITEMAP_PATHS = [
  "/",
  "/tradies",
  "/categories",
  "/advertise",
  "/how-it-works",
  "/markets",
  "/jobs/new",
  "/payments",
  "/pathways",
  "/safety",
  "/readiness",
  "/terms",
  "/privacy",
  "/legal-identification",
  "/contact",
  "/building-contracts",
  "/insurance",
  "/finance",
  "/recommendations",
] as const;

export const EXCLUDED_SITEMAP_PATHS = [
  "/login",
  "/register",
  "/secretary",
  "/launch-status",
  "/dashboard",
  "/admin",
  "/customer/profile",
] as const;

export type TradiesDirectoryFilters = {
  trade?: string;
  tradeName?: string;
  country?: string;
  state?: string;
  stateName?: string;
  region?: string;
};

export function tradiesDirectoryPath(filters: TradiesDirectoryFilters): string {
  const params = new URLSearchParams();
  if (filters.trade) params.set("trade", filters.trade);
  if (filters.country) params.set("country", filters.country);
  if (filters.state) params.set("state", filters.state);
  if (filters.region) params.set("region", filters.region);
  const query = params.toString();
  return query ? `/tradies?${query}` : "/tradies";
}

export function tradiesDirectoryCopy(filters: TradiesDirectoryFilters): { title: string; description: string } {
  const place = filters.region || filters.stateName || filters.country || "";
  if (filters.tradeName && place) {
    return {
      title: `${filters.tradeName} providers in ${place}`,
      description: `Browse ${filters.tradeName} listings in ${place} on Uber Tradies. Compare lawful providers, availability, and ratings.`,
    };
  }
  if (filters.tradeName) {
    return {
      title: `${filters.tradeName} providers`,
      description: `Browse ${filters.tradeName} listings on Uber Tradies. Compare local providers in every city and region, plus international and cross-border listings.`,
    };
  }
  if (place) {
    return {
      title: `Providers in ${place}`,
      description: `Find local Uber Tradies providers in ${place}. Filter lawful skills, trades, labour, training, professions, and businesses by availability and rating.`,
    };
  }
  return {
    title: "Find a provider",
    description:
      "Search Uber Tradies listings by category, country, state, region, availability, and rating. Local trades, labour, training, and professional services are listed in every city and region, with international and cross-border work worldwide.",
  };
}

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  index?: boolean;
  absoluteTitle?: boolean;
};

export function absoluteUrl(path: string): string {
  if (path === "/") return SITE_URL;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pageMetadata({
  title,
  description,
  path,
  index = true,
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  const socialTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    robots: index ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title: socialTitle,
      description,
      url: path,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_AU",
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
    },
  };
}

export function homepageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: OPERATOR.legalName,
        legalName: OPERATOR.legalName,
        url: SITE_URL,
        email: OPERATOR.contactEmail,
        telephone: OPERATOR.phone,
        areaServed: "Worldwide",
        identifier: [
          { "@type": "PropertyValue", "name": "ABN", value: OPERATOR.abn },
          { "@type": "PropertyValue", "name": "ACN", value: OPERATOR.acn },
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: ["en", "es", "fr", "de", "pt", "ar", "zh-Hans", "hi", "ja"],
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/tradies?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Service",
        "@id": `${SITE_URL}/#service`,
        name: "Uber Tradies marketplace",
        serviceType: "Local and international trades, labour, training and professional services marketplace",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: "Worldwide",
        url: SITE_URL,
        description: HOME_DESCRIPTION,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${SITE_URL}/#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Find providers", item: `${SITE_URL}/tradies` },
          { "@type": "ListItem", position: 3, name: "Occupation families", item: `${SITE_URL}/categories` },
          { "@type": "ListItem", position: 4, name: "How it works", item: `${SITE_URL}/how-it-works` },
          { "@type": "ListItem", position: 5, name: "Readiness", item: `${SITE_URL}/readiness` },
        ],
      },
    ],
  };
}

export function truncateDescription(value: string, max = 160): string {
  const compact = value.replace(/\s+/g, " ").trim();
  if (compact.length <= max) return compact;
  return `${compact.slice(0, max - 1).trimEnd()}…`;
}
