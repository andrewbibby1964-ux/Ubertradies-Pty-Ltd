"use client";

import { LOCALES } from "@/lib/i18n/locales";
import { useI18n } from "./I18nProvider";

export function LanguageSelector() {
  const { locale, setLocale, t } = useI18n();
  return (
    <label className="field w-[8.4rem] sm:w-[10.5rem]">
      <span className="sr-only">{t("language")}</span>
      <select
        className="input !py-2.5 !px-2 text-sm"
        value={locale}
        aria-label={t("language")}
        onChange={(event) => setLocale(event.target.value)}
        aria-live="polite"
      >
        {LOCALES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}
