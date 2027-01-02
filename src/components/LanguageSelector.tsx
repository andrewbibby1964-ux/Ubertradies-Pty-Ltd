"use client";

import { usePathname, useRouter } from "next/navigation";
import { LOCALES, normalizeLocale } from "@/lib/i18n/locales";
import { isHreflangPath } from "@/lib/language-urls";
import { useI18n } from "./I18nProvider";

export function LanguageSelector() {
  const { locale, setLocale, t } = useI18n();
  const pathname = usePathname();
  const router = useRouter();

  function onChange(value: string) {
    const next = normalizeLocale(value);
    setLocale(next);
    if (!isHreflangPath(pathname)) return;
    const params = new URLSearchParams(window.location.search);
    if (next === "en") params.delete("lang");
    else params.set("lang", next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <label className="field w-[8.4rem] sm:w-[10.5rem]">
      <span className="sr-only">{t("language")}</span>
      <select
        className="input !py-2.5 !px-2 text-sm"
        value={locale}
        aria-label={t("language")}
        onChange={(event) => onChange(event.target.value)}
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
