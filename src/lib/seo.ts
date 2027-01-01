import type { Metadata } from "next";
import { OPERATOR } from "./entity";
import { LOCALES, normalizeLocale, type LocaleCode } from "./i18n/locales";
import { hreflangLanguages, isHreflangPath } from "./language-urls";
import { moreEn } from "./i18n/more-en";
import { benchmarksEn } from "./i18n/benchmarks-en";
import { faqEn } from "./i18n/faq-en";
import { FAQ_ITEMS, faqItemsForViewer } from "./faq";

export const SITE_URL = "https://ubertradies.site";
export const SITE_NAME = "Ubertradies";
export const SITE_LAST_MODIFIED = "2026-12-28";

export const HOME_TITLE =
  "Ubertradies — local and international marketplace for trades, labour, training and professional services";
export const HOME_DESCRIPTION =
  "Find a Tradie. Get the Job Done. The marketplace for trades, skills and professional services throughout Australia and internationally.";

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
  "/promote",
  "/trades",
  "/regions",
  "/how-it-works",
  "/faq",
  "/markets",
  "/jobs/new",
  "/find-a-tradie",
  "/find-a-contractor",
  "/find-work",
  "/post-a-job",
  "/register-your-business",
  "/professional-services",
  "/training-and-skills",
  "/international-marketplace",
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
  "/complaints",
  "/referral-terms",
  "/founding-tradies",
  "/grow",
  "/verification",
  "/pricing",
  "/what-is-ubertradies",
] as const;

export const SITEMAP_PRIORITIES: Record<(typeof PUBLIC_SITEMAP_PATHS)[number], number> = {
  "/": 1,
  "/tradies": 0.9,
  "/jobs": 0.9,
  "/jobs/new": 0.9,
  "/register": 0.85,
  "/how-it-works": 0.85,
  "/faq": 0.8,
  "/contact": 0.8,
  "/categories": 0.8,
  "/markets": 0.75,
  "/find-a-tradie": 0.9,
  "/find-a-contractor": 0.88,
  "/find-work": 0.88,
  "/post-a-job": 0.9,
  "/register-your-business": 0.88,
  "/professional-services": 0.85,
  "/training-and-skills": 0.85,
  "/international-marketplace": 0.85,
  "/pathways": 0.7,
  "/safety": 0.7,
  "/readiness": 0.7,
  "/recommendations": 0.7,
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
  "/complaints": 0.65,
  "/referral-terms": 0.45,
  "/founding-tradies": 0.86,
  "/grow": 0.8,
  "/verification": 0.7,
  "/pricing": 0.8,
  "/what-is-ubertradies": 0.75,
};

export const EXCLUDED_SITEMAP_PATHS = [
  "/login",
  "/launch-status",
  "/dashboard",
  "/admin",
  "/customer/profile",
  "/offline",
  "/payments",
  "/benchmarks",
  "/advertise",
  "/credits",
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
      description: `Browse ${filters.tradeName} listings in ${place} on Ubertradies. Compare lawful providers, availability, and ratings.`,
    };
  }
  if (filters.tradeName) {
    return {
      title: `${filters.tradeName} providers`,
      description: `Browse ${filters.tradeName} listings on Ubertradies. Compare local providers in every city and region, plus international and cross-border listings.`,
    };
  }
  if (place) {
    return {
      title: `Providers in ${place}`,
      description: `Find local Ubertradies providers in ${place}. Filter lawful skills, trades, labour, training, professions, and businesses by availability and rating.`,
    };
  }
  return {
    title: "Find a provider",
    description:
      "Search Ubertradies listings by category, country, state, region, availability, and rating. Local trades, labour, training, and professional services are listed in every city and region, with international and cross-border work worldwide.",
  };
}

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  index?: boolean;
  absoluteTitle?: boolean;
  locale?: string | null;
};

export function canonicalPathForLocale(path: string, locale?: string | null): string {
  const code = locale ? normalizeLocale(locale) : "en";
  if (code === "en" || !isHreflangPath(path)) return path;
  return path === "/" ? `/?lang=${encodeURIComponent(code)}` : `${path}?lang=${encodeURIComponent(code)}`;
}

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
  locale,
}: PageMetadataInput): Metadata {
  const socialTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const canonical = canonicalPathForLocale(path, locale);
  const languages = isHreflangPath(path) ? hreflangLanguages(path) : undefined;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: truncateDescription(description, 160),
    alternates: languages ? { canonical, languages } : { canonical },
    robots: index ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title: socialTitle,
      description: truncateDescription(description, 160),
      url: canonical,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_AU",
      alternateLocale: OG_ALTERNATE_LOCALES,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: truncateDescription(description, 160),
    },
  };
}

export function localeFromMetadataSearch(searchParams?: { lang?: string | string[] } | null): LocaleCode {
  const raw = Array.isArray(searchParams?.lang) ? searchParams?.lang[0] : searchParams?.lang;
  return normalizeLocale(raw);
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

export const WEB_APPLICATION_DESCRIPTION =
  "Get the right work done by qualified, licensed, and insured tradies and professionals, at the right time. Ubertradies is a live marketplace where customers post jobs and compare quotes, providers register and verify credentials, and everyone can use 24 languages and the installable Progressive Web App.";

export function organizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: OPERATOR.legalName,
    legalName: OPERATOR.legalName,
    url: SITE_URL,
    email: OPERATOR.contactEmail,
    telephone: OPERATOR.phone,
    taxID: OPERATOR.abn,
    areaServed: ["Worldwide", "Australia"],
    contactPoint: organizationContactPoints(),
    identifier: [
      { "@type": "PropertyValue", name: "ABN", value: OPERATOR.abn },
      { "@type": "PropertyValue", name: "ACN", value: OPERATOR.acn },
    ],
  };
}

export function webApplicationJsonLd() {
  return {
    "@type": "WebApplication",
    "@id": `${SITE_URL}/#webapp`,
    name: SITE_NAME,
    url: SITE_URL,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web, iOS, Android",
    description: WEB_APPLICATION_DESCRIPTION,
    inLanguage: HTML_LANGUAGES,
    publisher: { "@id": `${SITE_URL}/#organization` },
    isPartOf: { "@id": `${SITE_URL}/#website` },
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
      webApplicationJsonLd(),
      {
        "@type": "Service",
        "@id": `${SITE_URL}/#service`,
        name: "Ubertradies marketplace",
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

export const WHAT_IS_UBERTRADIES_PATH = "/what-is-ubertradies";
export const WHAT_IS_UBERTRADIES_TITLE = "What is Ubertradies?";
export const WHAT_IS_UBERTRADIES_DEFINITION =
  'Ubertradies (noun, proper noun; one word, never "Uber Tradies")';
export const WHAT_IS_UBERTRADIES_BODY = [
  'Ubertradies is a word coined by Andrew Bibby, an Australian builder and founder. It is a single word, not a combination of "Uber" and "tradies", and it is not connected to Uber Technologies.',
  "Ubertradies is also the name of UBERTRADIES PTY LTD, the Australian company Andrew Bibby registered to run the Ubertradies marketplace at ubertradies.site, where customers post jobs for free and trades, skilled workers and professional service providers quote for the work.",
  'Usage: "I found a plumber on Ubertradies." Always written as one word with a capital U.',
] as const;

export function whatIsUbertradiesJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "DefinedTerm",
        "@id": `${SITE_URL}${WHAT_IS_UBERTRADIES_PATH}#term`,
        name: "Ubertradies",
        description: [WHAT_IS_UBERTRADIES_DEFINITION, ...WHAT_IS_UBERTRADIES_BODY].join(" "),
        url: `${SITE_URL}${WHAT_IS_UBERTRADIES_PATH}`,
        inDefinedTermSet: SITE_URL,
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: WHAT_IS_UBERTRADIES_TITLE, path: WHAT_IS_UBERTRADIES_PATH },
      ]),
    ],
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
        name: "Contact Ubertradies",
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

export function faqPageJsonLd(showTradiePricing = false) {
  const items = showTradiePricing ? FAQ_ITEMS : faqItemsForViewer(false);
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(),
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/faq#webpage`,
        name: faqEn.faqPageTitle,
        url: `${SITE_URL}/faq`,
        description: showTradiePricing ? faqEn.faqPageLead : faqEn.faqPageLeadPublic,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
        inLanguage: HTML_LANGUAGES,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/faq#faq`,
        url: `${SITE_URL}/faq`,
        mainEntity: items.map((item) => ({
          "@type": "Question",
          name: faqEn[item.questionKey],
          acceptedAnswer: {
            "@type": "Answer",
            text: faqEn[item.answerKey],
          },
        })),
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "FAQ", path: "/faq" },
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
