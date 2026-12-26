import type { Metadata } from "next";
import { OPERATOR } from "./entity";
import { LOCALES } from "./i18n/locales";
import { moreEn } from "./i18n/more-en";
import { benchmarksEn } from "./i18n/benchmarks-en";
import { foundingEn } from "./i18n/founding-en";

export const SITE_URL = "https://ubertradies.site";
export const SITE_NAME = "Uber Tradies";
export const SITE_LAST_MODIFIED = "2026-12-26";

export const HOME_TITLE =
  "Uber Tradies — local and international marketplace for trades, labour, training and professional services";
export const HOME_DESCRIPTION =
  "Uber Tradies is a pathway and a guide, and the local and international marketplace for trades, labour, training and professional services, operated by UBERTRADIES PTY LTD (ABN 72 702 459 256). Find local providers in every city and region, or post international and cross-border work worldwide. Providers self-declare credentials. Stripe Checkout collects platform credits. Job settlements stay off-platform.";

export const OG_LOCALE_BY_CODE: Record<(typeof LOCALES)[number]["code"], string> = {
  en: "en_AU",
  es: "es_ES",
  fr: "fr_FR",
  de: "de_DE",
  pt: "pt_PT",
  it: "it_IT",
  nl: "nl_NL",
  pl: "pl_PL",
  tr: "tr_TR",
  ar: "ar_SA",
  hi: "hi_IN",
  "zh-Hans": "zh_CN",
  "zh-Hant": "zh_TW",
  ja: "ja_JP",
  ko: "ko_KR",
  vi: "vi_VN",
  id: "id_ID",
  th: "th_TH",
  fil: "fil_PH",
  ru: "ru_RU",
  uk: "uk_UA",
  sw: "sw_KE",
  he: "he_IL",
  ur: "ur_PK",
};

export const OG_ALTERNATE_LOCALES = LOCALES.filter((locale) => locale.code !== "en").map(
  (locale) => OG_LOCALE_BY_CODE[locale.code],
);

export const HTML_LANGUAGES = LOCALES.map((locale) => locale.htmlLang);

export const PUBLIC_SITEMAP_PATHS = [
  "/",
  "/tradies",
  "/jobs",
  "/categories",
  "/advertise",
  "/promote",
  "/trades",
  "/regions",
  "/how-it-works",
  "/markets",
  "/jobs/new",
  "/payments",
  "/benchmarks",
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
  "/register",
  "/secretary",
  "/upon",
  "/locations/sydney",
  "/locations/central-coast",
  "/locations/newcastle",
] as const;

export const SITEMAP_PRIORITIES: Record<(typeof PUBLIC_SITEMAP_PATHS)[number], number> = {
  "/": 1,
  "/tradies": 0.9,
  "/jobs": 0.9,
  "/jobs/new": 0.9,
  "/register": 0.85,
  "/how-it-works": 0.85,
  "/contact": 0.8,
  "/categories": 0.8,
  "/markets": 0.75,
  "/payments": 0.75,
  "/benchmarks": 0.85,
  "/pathways": 0.7,
  "/safety": 0.7,
  "/readiness": 0.7,
  "/recommendations": 0.7,
  "/advertise": 0.65,
  "/promote": 0.7,
  "/trades": 0.8,
  "/regions": 0.8,
  "/secretary": 0.65,
  "/legal-identification": 0.6,
  "/building-contracts": 0.55,
  "/insurance": 0.55,
  "/finance": 0.55,
  "/privacy": 0.4,
  "/terms": 0.4,
  "/upon": 0.7,
  "/locations/sydney": 0.8,
  "/locations/central-coast": 0.8,
  "/locations/newcastle": 0.8,
};

export const EXCLUDED_SITEMAP_PATHS = [
  "/login",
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
      alternateLocale: OG_ALTERNATE_LOCALES,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
    },
  };
}

function organizationContactPoints() {
  return [
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: OPERATOR.emails.enquiries,
      areaServed: ["Worldwide", "AU"],
      availableLanguage: HTML_LANGUAGES,
    },
    {
      "@type": "ContactPoint",
      contactType: "help",
      email: OPERATOR.emails.help,
      areaServed: ["Worldwide", "AU"],
      availableLanguage: HTML_LANGUAGES,
    },
    {
      "@type": "ContactPoint",
      contactType: "technical support",
      email: OPERATOR.emails.support,
      areaServed: ["Worldwide", "AU"],
      availableLanguage: HTML_LANGUAGES,
    },
    {
      "@type": "ContactPoint",
      contactType: "administration",
      email: OPERATOR.emails.admin,
      telephone: OPERATOR.phone,
      areaServed: ["Worldwide", "AU"],
      availableLanguage: HTML_LANGUAGES,
    },
    {
      "@type": "ContactPoint",
      contactType: "operations",
      email: OPERATOR.emails.operations,
      areaServed: ["Worldwide", "AU"],
      availableLanguage: HTML_LANGUAGES,
    },
    {
      "@type": "ContactPoint",
      contactType: "owner",
      email: OPERATOR.emails.owner,
      areaServed: ["Worldwide", "AU"],
      availableLanguage: HTML_LANGUAGES,
    },
  ];
}

export function organizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: OPERATOR.legalName,
    legalName: OPERATOR.legalName,
    url: SITE_URL,
    email: OPERATOR.contactEmail,
    telephone: OPERATOR.phone,
    areaServed: ["Worldwide", "Australia"],
    contactPoint: organizationContactPoints(),
    identifier: [
      { "@type": "PropertyValue", name: "ABN", value: OPERATOR.abn },
      { "@type": "PropertyValue", name: "ACN", value: OPERATOR.acn },
    ],
  };
}

export function websiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: HTML_LANGUAGES,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/tradies?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function homepageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(),
      websiteJsonLd(),
      {
        "@type": "Service",
        "@id": `${SITE_URL}/#service`,
        name: "Uber Tradies marketplace",
        serviceType: "Local and international trades, labour, training and professional services marketplace",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: ["Worldwide", "Australia"],
        url: SITE_URL,
        description: HOME_DESCRIPTION,
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Find providers", path: "/tradies" },
        { name: "Occupation families", path: "/categories" },
        { name: "How it works", path: "/how-it-works" },
        { name: "Readiness", path: "/readiness" },
      ]),
    ],
  };
}

export type BreadcrumbItem = {
  name: string;
  path: string;
};

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function contactPageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(),
      {
        "@type": "ContactPage",
        "@id": `${SITE_URL}/contact#contact`,
        name: "Contact Uber Tradies",
        url: `${SITE_URL}/contact`,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
        mainEntity: { "@id": `${SITE_URL}/#organization` },
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Contact", path: "/contact" },
      ]),
    ],
  };
}

export function howItWorksFaqJsonLd() {
  const faqs = [
    { question: moreEn.howStep1Title, answer: moreEn.howStep1Body },
    { question: moreEn.howStep2Title, answer: moreEn.howStep2Body },
    { question: moreEn.howStep3Title, answer: moreEn.howStep3Body },
    { question: moreEn.howStep4Title, answer: moreEn.howStep4Body },
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/how-it-works#faq`,
        url: `${SITE_URL}/how-it-works`,
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "How it works", path: "/how-it-works" },
      ]),
    ],
  };
}

export function benchmarksPageJsonLd() {
  const faqs = [
    { question: benchmarksEn.benchmarksFaq1Q, answer: benchmarksEn.benchmarksFaq1A },
    { question: benchmarksEn.benchmarksFaq2Q, answer: benchmarksEn.benchmarksFaq2A },
    { question: benchmarksEn.benchmarksFaq3Q, answer: benchmarksEn.benchmarksFaq3A },
    { question: benchmarksEn.benchmarksFaq4Q, answer: benchmarksEn.benchmarksFaq4A },
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(),
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/benchmarks#webpage`,
        name: benchmarksEn.benchmarksPageTitle,
        url: `${SITE_URL}/benchmarks`,
        description: benchmarksEn.benchmarksPageLead,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
        inLanguage: HTML_LANGUAGES,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/benchmarks#faq`,
        url: `${SITE_URL}/benchmarks`,
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Benchmarks", path: "/benchmarks" },
      ]),
    ],
  };
}

export function locationPageJsonLd(location: { slug: string; name: string; path: string }) {
  const title =
    location.slug === "sydney"
      ? foundingEn.locationsSydneyTitle
      : location.slug === "central-coast"
        ? foundingEn.locationsCentralCoastTitle
        : foundingEn.locationsNewcastleTitle;
  const description =
    location.slug === "sydney"
      ? foundingEn.locationsSydneyOverview
      : location.slug === "central-coast"
        ? foundingEn.locationsCentralCoastOverview
        : foundingEn.locationsNewcastleOverview;
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(),
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}${location.path}#webpage`,
        name: title,
        url: `${SITE_URL}${location.path}`,
        description,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: {
          "@type": "Place",
          name: `${location.name}, NSW, Australia`,
          address: {
            "@type": "PostalAddress",
            addressRegion: "NSW",
            addressCountry: "AU",
          },
        },
        inLanguage: HTML_LANGUAGES,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Benchmarks", path: "/benchmarks" },
        { name: location.name, path: location.path },
      ]),
    ],
  };
}

export function publicPageJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    ...breadcrumbJsonLd(items),
  };
}

export function truncateDescription(value: string, max = 160): string {
  const compact = value.replace(/\s+/g, " ").trim();
  if (compact.length <= max) return compact;
  return `${compact.slice(0, max - 1).trimEnd()}…`;
}
