export const QUOTE_INCLUDE_KEYS = ["availability", "price", "fees", "licence_insurance", "timeframe"] as const;
export type QuoteIncludeKey = (typeof QUOTE_INCLUDE_KEYS)[number];

export const DEFAULT_QUOTE_INCLUDE: QuoteIncludeKey[] = [...QUOTE_INCLUDE_KEYS];

export const QUOTE_INCLUDE_LABELS: Record<QuoteIncludeKey, string> = {
  availability: "Availability or start date",
  price: "Price or rate",
  fees: "Call-out, delivery, or pickup fees",
  licence_insurance: "Licence or insurance details",
  timeframe: "Timeframe to finish the work",
};

export function isQuoteIncludeKey(value: unknown): value is QuoteIncludeKey {
  return typeof value === "string" && (QUOTE_INCLUDE_KEYS as readonly string[]).includes(value);
}

export function normalizeQuoteInclude(value: unknown): QuoteIncludeKey[] {
  const raw = Array.isArray(value) ? value : [];
  const selected = QUOTE_INCLUDE_KEYS.filter((key) => raw.includes(key));
  return selected.length > 0 ? selected : [...DEFAULT_QUOTE_INCLUDE];
}

export function quoteIncludeFromJob(value: unknown): QuoteIncludeKey[] {
  if (typeof value === "string") {
    try {
      return normalizeQuoteInclude(JSON.parse(value) as unknown);
    } catch {
      return [...DEFAULT_QUOTE_INCLUDE];
    }
  }
  return normalizeQuoteInclude(value);
}

export function quoteIncludeLabels(keys: readonly QuoteIncludeKey[]): string[] {
  return keys.map((key) => QUOTE_INCLUDE_LABELS[key]);
}

export function cleanIsoDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  const date = new Date(`${trimmed}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  if (date.toISOString().slice(0, 10) !== trimmed) return null;
  return trimmed;
}

function isoFromDate(value: Date): string {
  if (value.getUTCHours() === 0 && value.getUTCMinutes() === 0 && value.getUTCSeconds() === 0) {
    return value.toISOString().slice(0, 10);
  }
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatQuoteDate(value: unknown): string | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return isoFromDate(value);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  const iso = cleanIsoDate(trimmed.slice(0, 10));
  if (iso && (trimmed.length === 10 || trimmed[10] === "T" || trimmed[10] === " ")) return iso;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return isoFromDate(parsed);
}
