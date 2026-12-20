"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getDictionary, type Dictionary, type MessageKey } from "@/lib/i18n/dictionaries";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_STORAGE_KEY,
  detectBrowserLocale,
  localeMeta,
  normalizeLocale,
  type LocaleCode,
} from "@/lib/i18n/locales";

type I18nContextValue = {
  locale: LocaleCode;
  dir: "ltr" | "rtl";
  htmlLang: string;
  t: (key: MessageKey) => string;
  setLocale: (locale: string) => void;
  dictionary: Dictionary;
};

const I18nContext = createContext<I18nContextValue | null>(null);

function persistLocale(locale: LocaleCode) {
  document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(locale)}; path=/; max-age=31536000; samesite=lax`;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore private-mode storage failures.
  }
}

function applyDocumentLocale(locale: LocaleCode) {
  const meta = localeMeta(locale);
  document.documentElement.lang = meta.htmlLang;
  document.documentElement.dir = meta.dir;
}

export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale?: string;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<LocaleCode>(normalizeLocale(initialLocale) || DEFAULT_LOCALE);

  useEffect(() => {
    const stored =
      window.localStorage.getItem(LOCALE_STORAGE_KEY) ||
      document.cookie
        .split("; ")
        .find((part) => part.startsWith(`${LOCALE_COOKIE}=`))
        ?.split("=")[1];
    const next = stored
      ? normalizeLocale(decodeURIComponent(stored))
      : detectBrowserLocale(navigator.languages?.length ? navigator.languages : [navigator.language]);
    setLocaleState(next);
    persistLocale(next);
    applyDocumentLocale(next);
  }, []);

  const setLocale = useCallback((value: string) => {
    const next = normalizeLocale(value);
    setLocaleState(next);
    persistLocale(next);
    applyDocumentLocale(next);
  }, []);

  const value = useMemo<I18nContextValue>(() => {
    const meta = localeMeta(locale);
    const dictionary = getDictionary(locale);
    return {
      locale,
      dir: meta.dir,
      htmlLang: meta.htmlLang,
      dictionary,
      t: (key) => dictionary[key],
      setLocale,
    };
  }, [locale, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    const dictionary = getDictionary(DEFAULT_LOCALE);
    return {
      locale: DEFAULT_LOCALE,
      dir: "ltr" as const,
      htmlLang: "en",
      dictionary,
      t: (key: MessageKey) => dictionary[key],
      setLocale: () => undefined,
    };
  }
  return context;
}
