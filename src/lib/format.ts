import { currencyForRegion, localeForRegion } from "./constants";
import { localeForCountry } from "./geo";

export function money(
  value: string | number | null | undefined,
  currency = "AUD",
  locale = "en-AU",
): string {
  if (value === null || value === undefined || value === "") return "—";
  const n = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(n)) return "—";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: currency === "AUD" ? "symbol" : "code",
    maximumFractionDigits: 0,
  }).format(n);
}

export function moneyForRegion(
  value: string | number | null | undefined,
  region?: string | null,
  country?: string | null,
  locale?: string | null,
): string {
  return money(value, currencyForRegion(region, country), locale || localeForRegion(region, country));
}

export function moneyRange(
  min: string | number | null,
  max: string | number | null,
  region?: string | null,
): string {
  if (min == null && max == null) return "Budget on request";
  if (min != null && max != null) return `${moneyForRegion(min, region)} – ${moneyForRegion(max, region)}`;
  if (min != null) return `From ${moneyForRegion(min, region)}`;
  return `Up to ${moneyForRegion(max, region)}`;
}

export function hasHourlyRates(min: string | number | null, max: string | number | null): boolean {
  const minRate = min == null || min === "" ? null : Number(min);
  const maxRate = max == null || max === "" ? null : Number(max);
  return !((minRate == null || minRate === 0) && (maxRate == null || maxRate === 0));
}

export function rateRange(
  min: string | number | null,
  max: string | number | null,
  region?: string | null,
  emptyLabel = "Rates on request",
): string {
  const minRate = min == null || min === "" ? null : Number(min);
  const maxRate = max == null || max === "" ? null : Number(max);
  if (!hasHourlyRates(min, max)) return emptyLabel;
  if (minRate != null && maxRate != null) return `${moneyForRegion(minRate, region)}–${moneyForRegion(maxRate, region)}/hr`;
  if (minRate != null) return `From ${moneyForRegion(minRate, region)}/hr`;
  return `Up to ${moneyForRegion(maxRate ?? 0, region)}/hr`;
}

export function formatDate(value: string | Date, timeZone = "Australia/Sydney", locale = "en-AU"): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone }).format(d);
}

export function formatDateTime(value: string | Date, timeZone = "Australia/Sydney", locale = "en-AU"): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone }).format(d);
}

export function formatNumber(value: number, locale = "en"): string {
  return new Intl.NumberFormat(locale).format(value);
}

export function localeFromCountry(country?: string | null): string {
  return localeForCountry(country);
}

export function stars(rating: string | number): string {
  const n = typeof rating === "number" ? rating : Number(rating);
  if (!n) return "No reviews yet";
  return `${n.toFixed(1)} ★`;
}
