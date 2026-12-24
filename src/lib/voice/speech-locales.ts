import { LOCALES, type LocaleCode } from "../i18n/locales";

export const SPEECH_LOCALES: Record<LocaleCode, string> = {
  en: "en-AU",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  pt: "pt-BR",
  it: "it-IT",
  nl: "nl-NL",
  pl: "pl-PL",
  tr: "tr-TR",
  ar: "ar-SA",
  hi: "hi-IN",
  "zh-Hans": "zh-CN",
  "zh-Hant": "zh-TW",
  ja: "ja-JP",
  ko: "ko-KR",
  vi: "vi-VN",
  id: "id-ID",
  th: "th-TH",
  fil: "fil-PH",
  ru: "ru-RU",
  uk: "uk-UA",
  sw: "sw-KE",
  he: "he-IL",
  ur: "ur-PK",
};

export function speechLocaleFor(locale: string | null | undefined): string {
  const code = LOCALES.find((item) => item.code === locale)?.code;
  if (code) return SPEECH_LOCALES[code];
  return SPEECH_LOCALES.en;
}

export function allSpeechLocalesMapped(): boolean {
  return LOCALES.every((locale) => Boolean(SPEECH_LOCALES[locale.code]));
}
