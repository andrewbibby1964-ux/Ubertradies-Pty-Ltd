import { LOCALES, type LocaleCode, normalizeLocale } from "./i18n/locales";
import { SITE_URL } from "./seo";

export const HREFLANG_PATHS = [
  "/",
  "/international-marketplace",
  "/markets",
  "/how-it-works",
  "/faq",
  "/regions/new-zealand",
  "/regions/united-kingdom",
  "/regions/united-states",
  "/regions/canada",
  "/regions/singapore",
  "/regions/australia",
  "/founding-tradies",
  "/grow",
  "/verification",
  "/find-a-tradie",
  "/post-a-job",
] as const;

export function isHreflangPath(path: string): boolean {
  return (HREFLANG_PATHS as readonly string[]).includes(path);
}

export function languageUrl(path: string, locale: LocaleCode): string {
  const base = path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
  if (locale === "en") return path === "/" ? SITE_URL : base;
  const join = base.includes("?") ? "&" : "?";
  return `${base}${join}lang=${encodeURIComponent(locale)}`;
}

export function hreflangLanguages(path: string): Record<string, string> {
  const languages: Record<string, string> = {
    "x-default": languageUrl(path, "en"),
  };
  for (const locale of LOCALES) {
    languages[locale.htmlLang] = languageUrl(path, locale.code);
  }
  return languages;
}

export function localeFromSearch(value: string | null | undefined): LocaleCode | null {
  if (!value) return null;
  return normalizeLocale(value);
}
