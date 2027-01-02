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

type JobPlace = { region?: string | null; country?: string | null; currency?: string | null };

/** Amounts on a job stay in the currency it was posted in, even if its location would now give another. */
export function jobCurrency(job: JobPlace): string {
  return job.currency || currencyForRegion(job.region, job.country);
}

export function jobMoney(value: string | number | null | undefined, job: JobPlace): string {
  return money(value, jobCurrency(job), localeForRegion(job.region, job.country));
}

export function jobBudget(job: JobPlace & { budget_min: string | number | null; budget_max: string | number | null }): string {
  const { budget_min: min, budget_max: max } = job;
  if (min == null && max == null) return "Budget on request";
  if (min != null && max != null) return `${jobMoney(min, job)} – ${jobMoney(max, job)}`;
  return min != null ? `From ${jobMoney(min, job)}` : `Up to ${jobMoney(max, job)}`;
}

export function rateRange(
  min: string | number | null,
  max: string | number | null,
  region?: string | null,
  country?: string | null,
): string {
  const minRate = min == null || min === "" ? null : Number(min);
  const maxRate = max == null || max === "" ? null : Number(max);
  if ((minRate == null || minRate === 0) && (maxRate == null || maxRate === 0)) return "Rates on request";
  if (minRate != null && maxRate != null) {
    return `${moneyForRegion(minRate, region, country)}–${moneyForRegion(maxRate, region, country)}/hr`;
  }
  if (minRate != null) return `From ${moneyForRegion(minRate, region, country)}/hr`;
  return `Up to ${moneyForRegion(maxRate ?? 0, region, country)}/hr`;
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
