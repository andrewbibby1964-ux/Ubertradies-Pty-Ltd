import type { Metadata } from "next";
import { OPERATOR } from "./entity";

export const SITE_URL = "https://ubertradies.site";
export const SITE_NAME = "Uber Tradies";
export const SITE_LAST_MODIFIED = "2026-12-20";

export const HOME_TITLE =
  "Uber Tradies — worldwide marketplace for lawful skills, trades, and professions";
export const HOME_DESCRIPTION =
  "Uber Tradies marketplace for UBERTRADIES PTY LTD (ABN 72 702 459 256). Anyone offering lawful work can list a skill, trade, profession, or business, including legal NDIS work in Australia. Live job requests, quotes, and bookings launched first in NSW and are now open worldwide. Stripe Checkout collects platform credits and fees. Job settlements stay off-platform.";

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
  "/terms",
  "/privacy",
] as const;

export const EXCLUDED_SITEMAP_PATHS = [
  "/login",
  "/register",
  "/readiness",
  "/launch-status",
  "/secretary",
] as const;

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
        areaServed: ["Australia", "New Zealand"],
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
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/tradies?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

export function truncateDescription(value: string, max = 160): string {
  const compact = value.replace(/\s+/g, " ").trim();
  if (compact.length <= max) return compact;
  return `${compact.slice(0, max - 1).trimEnd()}…`;
}
