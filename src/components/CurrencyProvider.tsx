"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { convertAudAmount, formatConvertedMoney, type FxTable } from "@/lib/fx/convert";
import {
  BASE_CURRENCY,
  CURRENCY_COOKIE,
  CURRENCY_STORAGE_KEY,
  STRIPE_CURRENCIES,
  normalizeCurrency,
  type StripeCurrency,
} from "@/lib/fx/currencies";
import { FALLBACK_RATES_FROM_AUD } from "@/lib/fx/fallback-rates";

type CurrencyContextValue = {
  currency: StripeCurrency;
  setCurrency: (currency: string) => void;
  rates: Record<string, number>;
  asOf: string;
  source: "live" | "fallback";
  formatAud: (amount: number) => string;
  quoteAud: (amount: number) => ReturnType<typeof convertAudAmount>;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

function persistCurrency(currency: StripeCurrency) {
  document.cookie = `${CURRENCY_COOKIE}=${encodeURIComponent(currency)}; path=/; max-age=31536000; samesite=lax`;
  try {
    window.localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
  } catch {
    // Ignore private-mode storage failures.
  }
}

export function CurrencyProvider({
  initialCurrency,
  initialFx,
  children,
}: {
  initialCurrency?: string;
  initialFx?: FxTable;
  children: React.ReactNode;
}) {
  const [currency, setCurrencyState] = useState<StripeCurrency>(normalizeCurrency(initialCurrency) || BASE_CURRENCY);
  const [table, setTable] = useState<FxTable>(
    initialFx ?? { asOf: "fallback", source: "fallback", rates: { ...FALLBACK_RATES_FROM_AUD } },
  );

  useEffect(() => {
    const stored =
      window.localStorage.getItem(CURRENCY_STORAGE_KEY) ||
      document.cookie
        .split("; ")
        .find((part) => part.startsWith(`${CURRENCY_COOKIE}=`))
        ?.split("=")[1];
    if (stored) {
      const next = normalizeCurrency(decodeURIComponent(stored));
      setCurrencyState(next);
      persistCurrency(next);
    } else {
      persistCurrency(currency);
    }
  }, [currency]);

  useEffect(() => {
    fetch("/api/fx")
      .then((res) => res.json())
      .then((payload: { rates?: Record<string, number>; asOf?: string; source?: "live" | "fallback" }) => {
        if (!payload.rates) return;
        setTable({
          asOf: payload.asOf || table.asOf,
          source: payload.source === "live" ? "live" : "fallback",
          rates: payload.rates,
        });
      })
      .catch(() => undefined);
  }, [table.asOf]);

  const setCurrency = useCallback((value: string) => {
    const next = normalizeCurrency(value);
    setCurrencyState(next);
    persistCurrency(next);
  }, []);

  const value = useMemo<CurrencyContextValue>(() => {
    return {
      currency,
      setCurrency,
      rates: table.rates,
      asOf: table.asOf,
      source: table.source,
      formatAud: (amount: number) => formatConvertedMoney(amount, currency, "en-AU", table.rates),
      quoteAud: (amount: number) => convertAudAmount(amount, currency, table),
    };
  }, [currency, setCurrency, table]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    return {
      currency: BASE_CURRENCY,
      setCurrency: () => undefined,
      rates: { ...FALLBACK_RATES_FROM_AUD },
      asOf: "fallback",
      source: "fallback" as const,
      formatAud: (amount: number) => formatConvertedMoney(amount, BASE_CURRENCY),
      quoteAud: (amount: number) => convertAudAmount(amount, BASE_CURRENCY),
    };
  }
  return context;
}

export { STRIPE_CURRENCIES };
