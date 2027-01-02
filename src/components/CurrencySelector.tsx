"use client";

import { STRIPE_CURRENCIES } from "@/lib/fx/currencies";
import { useI18n } from "./I18nProvider";
import { useCurrency } from "./CurrencyProvider";

export function CurrencySelector({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const { currency, setCurrency } = useCurrency();
  return (
    <label className={`field ${compact ? "w-[5.6rem] sm:w-[6.4rem]" : "w-full max-w-xs"}`}>
      <span className={compact ? "sr-only" : undefined}>{t("currency")}</span>
      <select
        className="input !py-2 !px-2 text-sm"
        value={currency}
        aria-label={t("currency")}
        onChange={(event) => setCurrency(event.target.value)}
      >
        {STRIPE_CURRENCIES.map((code) => (
          <option key={code} value={code}>
            {code}
          </option>
        ))}
      </select>
    </label>
  );
}
