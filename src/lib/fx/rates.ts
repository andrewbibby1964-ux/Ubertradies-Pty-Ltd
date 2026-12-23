import { FALLBACK_FX_AS_OF, FALLBACK_RATES_FROM_AUD } from "./fallback-rates";
import { STRIPE_CURRENCIES, type StripeCurrency } from "./currencies";
import type { FxTable } from "./convert";

const FX_ENDPOINT = "https://open.er-api.com/v6/latest/AUD";
const DAY_MS = 24 * 60 * 60 * 1000;

type CacheEntry = {
  fetchedAt: number;
  table: FxTable;
};

const cache: { current?: CacheEntry } = {};

function utcDateStamp(value = new Date()): string {
  return value.toISOString().slice(0, 10);
}

function mergeRates(live: Record<string, unknown> | undefined): Record<StripeCurrency, number> {
  const rates = { ...FALLBACK_RATES_FROM_AUD };
  if (!live) return rates;
  for (const code of STRIPE_CURRENCIES) {
    const value = live[code] ?? (code === "STD" ? live.STN : undefined);
    if (typeof value === "number" && Number.isFinite(value) && value > 0) {
      rates[code] = value;
    }
  }
  rates.AUD = 1;
  return rates;
}

export function fallbackFxTable(): FxTable {
  return {
    asOf: FALLBACK_FX_AS_OF,
    source: "fallback",
    rates: { ...FALLBACK_RATES_FROM_AUD },
  };
}

export async function getDailyFxRates(fetcher: typeof fetch = fetch): Promise<FxTable> {
  const now = Date.now();
  if (cache.current && now - cache.current.fetchedAt < DAY_MS && cache.current.table.asOf === utcDateStamp()) {
    return cache.current.table;
  }

  try {
    const response = await fetcher(FX_ENDPOINT, { cache: "no-store" });
    if (!response.ok) throw new Error("FX request failed");
    const payload = (await response.json()) as {
      result?: string;
      time_last_update_utc?: string;
      rates?: Record<string, unknown>;
    };
    if (payload.result !== "success" || !payload.rates) throw new Error("FX payload invalid");
    const table: FxTable = {
      asOf: utcDateStamp(),
      source: "live",
      rates: mergeRates(payload.rates),
    };
    cache.current = { fetchedAt: now, table };
    return table;
  } catch {
    const table = fallbackFxTable();
    cache.current = { fetchedAt: now, table };
    return table;
  }
}

export function resetFxCacheForTests() {
  cache.current = undefined;
}
