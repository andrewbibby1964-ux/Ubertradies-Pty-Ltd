export const BASE_CURRENCY = "AUD" as const;

/** Stripe presentment currencies, including three-decimal Gulf and Tunisian codes. */
export const STRIPE_CURRENCIES = [
  "USD", "AED", "AFN", "ALL", "AMD", "ANG", "AOA", "ARS", "AUD", "AWG", "AZN",
  "BAM", "BBD", "BDT", "BHD", "BIF", "BMD", "BND", "BOB", "BRL", "BSD", "BWP",
  "BYN", "BZD", "CAD", "CDF", "CHF", "CLP", "CNY", "COP", "CRC", "CVE", "CZK",
  "DJF", "DKK", "DOP", "DZD", "EGP", "ETB", "EUR", "FJD", "FKP", "GBP", "GEL",
  "GIP", "GMD", "GNF", "GTQ", "GYD", "HKD", "HNL", "HTG", "HUF", "IDR", "ILS",
  "INR", "ISK", "JMD", "JOD", "JPY", "KES", "KGS", "KHR", "KMF", "KRW", "KWD",
  "KYD", "KZT", "LAK", "LBP", "LKR", "LRD", "LSL", "MAD", "MDL", "MGA", "MKD",
  "MMK", "MNT", "MOP", "MUR", "MVR", "MWK", "MXN", "MYR", "MZN", "NAD", "NGN",
  "NIO", "NOK", "NPR", "NZD", "OMR", "PAB", "PEN", "PGK", "PHP", "PKR", "PLN",
  "PYG", "QAR", "RON", "RSD", "RUB", "RWF", "SAR", "SBD", "SCR", "SEK", "SGD",
  "SHP", "SLE", "SOS", "SRD", "STD", "SZL", "THB", "TJS", "TND", "TOP", "TRY",
  "TTD", "TWD", "TZS", "UAH", "UGX", "UYU", "UZS", "VND", "VUV", "WST", "XAF",
  "XCD", "XCG", "XOF", "XPF", "YER", "ZAR", "ZMW",
] as const;

export type StripeCurrency = (typeof STRIPE_CURRENCIES)[number];

export const ZERO_DECIMAL_CURRENCIES = [
  "BIF", "CLP", "DJF", "GNF", "JPY", "KMF", "KRW", "MGA", "PYG", "RWF", "VND", "VUV", "XAF", "XOF", "XPF",
] as const;

export const THREE_DECIMAL_CURRENCIES = ["BHD", "JOD", "KWD", "OMR", "TND"] as const;

/** Stripe still expects these as two-decimal amounts ending in 00. */
export const STRIPE_TWO_DECIMAL_WHOLE_CURRENCIES = ["ISK", "UGX"] as const;

export const CURRENCY_COOKIE = "ut_currency";
export const CURRENCY_STORAGE_KEY = "ut_currency";

const CURRENCY_SET = new Set<string>(STRIPE_CURRENCIES);
const ZERO_DECIMAL_SET = new Set<string>(ZERO_DECIMAL_CURRENCIES);
const THREE_DECIMAL_SET = new Set<string>(THREE_DECIMAL_CURRENCIES);
const WHOLE_TWO_DECIMAL_SET = new Set<string>(STRIPE_TWO_DECIMAL_WHOLE_CURRENCIES);

export function isStripeCurrency(value: string | null | undefined): value is StripeCurrency {
  return Boolean(value && CURRENCY_SET.has(value.toUpperCase()));
}

export function normalizeCurrency(value: string | null | undefined): StripeCurrency {
  const code = (value ?? "").trim().toUpperCase();
  return isStripeCurrency(code) ? code : BASE_CURRENCY;
}

export function stripeCurrencyCode(currency: string): string {
  return normalizeCurrency(currency).toLowerCase();
}

export function isZeroDecimalCurrency(currency: string): boolean {
  return ZERO_DECIMAL_SET.has(normalizeCurrency(currency));
}

export function isThreeDecimalCurrency(currency: string): boolean {
  return THREE_DECIMAL_SET.has(normalizeCurrency(currency));
}

export function isWholeTwoDecimalCurrency(currency: string): boolean {
  return WHOLE_TWO_DECIMAL_SET.has(normalizeCurrency(currency));
}

export function displayFractionDigits(currency: string): number {
  const code = normalizeCurrency(currency);
  if (isZeroDecimalCurrency(code) || isWholeTwoDecimalCurrency(code)) return 0;
  if (isThreeDecimalCurrency(code)) return 3;
  return 2;
}

export function currencyLabel(currency: string): string {
  return normalizeCurrency(currency);
}
