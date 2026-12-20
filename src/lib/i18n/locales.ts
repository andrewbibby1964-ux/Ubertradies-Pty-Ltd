export const LOCALE_COOKIE = "ut_locale";
export const LOCALE_STORAGE_KEY = "ut_locale";

export const LOCALES = [
  { code: "en", htmlLang: "en", label: "English", dir: "ltr" },
  { code: "es", htmlLang: "es", label: "Español", dir: "ltr" },
  { code: "fr", htmlLang: "fr", label: "Français", dir: "ltr" },
  { code: "de", htmlLang: "de", label: "Deutsch", dir: "ltr" },
  { code: "pt", htmlLang: "pt", label: "Português", dir: "ltr" },
  { code: "it", htmlLang: "it", label: "Italiano", dir: "ltr" },
  { code: "nl", htmlLang: "nl", label: "Nederlands", dir: "ltr" },
  { code: "pl", htmlLang: "pl", label: "Polski", dir: "ltr" },
  { code: "tr", htmlLang: "tr", label: "Türkçe", dir: "ltr" },
  { code: "ar", htmlLang: "ar", label: "العربية", dir: "rtl" },
  { code: "hi", htmlLang: "hi", label: "हिन्दी", dir: "ltr" },
  { code: "zh-Hans", htmlLang: "zh-Hans", label: "中文 (简体)", dir: "ltr" },
  { code: "zh-Hant", htmlLang: "zh-Hant", label: "中文 (繁體)", dir: "ltr" },
  { code: "ja", htmlLang: "ja", label: "日本語", dir: "ltr" },
  { code: "ko", htmlLang: "ko", label: "한국어", dir: "ltr" },
  { code: "vi", htmlLang: "vi", label: "Tiếng Việt", dir: "ltr" },
  { code: "id", htmlLang: "id", label: "Bahasa Indonesia", dir: "ltr" },
  { code: "th", htmlLang: "th", label: "ไทย", dir: "ltr" },
  { code: "fil", htmlLang: "fil", label: "Tagalog / Filipino", dir: "ltr" },
  { code: "ru", htmlLang: "ru", label: "Русский", dir: "ltr" },
  { code: "uk", htmlLang: "uk", label: "Українська", dir: "ltr" },
  { code: "sw", htmlLang: "sw", label: "Kiswahili", dir: "ltr" },
  { code: "he", htmlLang: "he", label: "עברית", dir: "rtl" },
  { code: "ur", htmlLang: "ur", label: "اردو", dir: "rtl" },
] as const;

export type LocaleCode = (typeof LOCALES)[number]["code"];
export type LocaleDir = (typeof LOCALES)[number]["dir"];

export const DEFAULT_LOCALE: LocaleCode = "en";

const ALIASES: Record<string, LocaleCode> = {
  en: "en",
  "en-au": "en",
  "en-nz": "en",
  "en-gb": "en",
  "en-us": "en",
  es: "es",
  fr: "fr",
  de: "de",
  pt: "pt",
  "pt-br": "pt",
  it: "it",
  nl: "nl",
  pl: "pl",
  tr: "tr",
  ar: "ar",
  hi: "hi",
  zh: "zh-Hans",
  "zh-cn": "zh-Hans",
  "zh-sg": "zh-Hans",
  "zh-hans": "zh-Hans",
  "zh-tw": "zh-Hant",
  "zh-hk": "zh-Hant",
  "zh-hant": "zh-Hant",
  ja: "ja",
  ko: "ko",
  vi: "vi",
  id: "id",
  th: "th",
  fil: "fil",
  tl: "fil",
  ru: "ru",
  uk: "uk",
  sw: "sw",
  he: "he",
  iw: "he",
  ur: "ur",
};

export function isLocaleCode(value: string | null | undefined): value is LocaleCode {
  return LOCALES.some((locale) => locale.code === value);
}

export function normalizeLocale(value: string | null | undefined): LocaleCode {
  const raw = (value ?? "").trim();
  if (!raw) return DEFAULT_LOCALE;
  if (isLocaleCode(raw)) return raw;
  const lower = raw.toLowerCase();
  if (ALIASES[lower]) return ALIASES[lower];
  const prefix = lower.split("-")[0] ?? "";
  return ALIASES[prefix] ?? DEFAULT_LOCALE;
}

export function localeMeta(code: string | null | undefined) {
  const normalized = normalizeLocale(code);
  return LOCALES.find((locale) => locale.code === normalized) ?? LOCALES[0];
}

export function detectBrowserLocale(languages: readonly string[] | undefined): LocaleCode {
  for (const language of languages ?? []) {
    const match = normalizeLocale(language);
    if (match !== DEFAULT_LOCALE || language.toLowerCase().startsWith("en")) return match;
  }
  return DEFAULT_LOCALE;
}
