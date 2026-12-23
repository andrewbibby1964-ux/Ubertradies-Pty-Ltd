import {
  BASE_CURRENCY,
  displayFractionDigits,
  isThreeDecimalCurrency,
  isWholeTwoDecimalCurrency,
  isZeroDecimalCurrency,
  normalizeCurrency,
  type StripeCurrency,
} from "./currencies";
import { FALLBACK_RATES_FROM_AUD } from "./fallback-rates";

export type FxQuote = {
  baseCurrency: typeof BASE_CURRENCY;
  currency: StripeCurrency;
  rate: number;
  asOf: string;
  source: "live" | "fallback";
  baseAmount: number;
  convertedAmount: number;
  stripeAmount: number;
};

export type FxTable = {
  asOf: string;
  source: "live" | "fallback";
  rates: Record<string, number>;
};

export function rateFor(currency: string, rates: Record<string, number> = FALLBACK_RATES_FROM_AUD): number {
  const code = normalizeCurrency(currency);
  const rate = rates[code] ?? FALLBACK_RATES_FROM_AUD[code];
  if (!Number.isFinite(rate) || rate <= 0) return FALLBACK_RATES_FROM_AUD[code];
  return rate;
}

export function roundMajorAmount(amount: number, currency: string): number {
  const digits = displayFractionDigits(currency);
  const factor = 10 ** digits;
  return Math.round((amount + Number.EPSILON) * factor) / factor;
}

export function toStripeMinorUnits(majorAmount: number, currency: string): number {
  const code = normalizeCurrency(currency);
  if (!Number.isFinite(majorAmount) || majorAmount <= 0) return 0;
  if (isZeroDecimalCurrency(code)) {
    return Math.max(1, Math.round(majorAmount));
  }
  if (isWholeTwoDecimalCurrency(code)) {
    return Math.max(100, Math.round(majorAmount) * 100);
  }
  if (isThreeDecimalCurrency(code)) {
    const thousandths = Math.round(majorAmount * 1000);
    const compatible = Math.max(10, Math.round(thousandths / 10) * 10);
    return compatible;
  }
  return Math.max(1, Math.round(majorAmount * 100));
}

export function fromStripeMinorUnits(stripeAmount: number, currency: string): number {
  const code = normalizeCurrency(currency);
  if (isZeroDecimalCurrency(code)) return stripeAmount;
  if (isThreeDecimalCurrency(code)) return stripeAmount / 1000;
  return stripeAmount / 100;
}

export function convertAudAmount(
  baseAmount: number,
  currency: string,
  table: Pick<FxTable, "rates" | "asOf" | "source"> = {
    rates: FALLBACK_RATES_FROM_AUD,
    asOf: "fallback",
    source: "fallback",
  },
): FxQuote {
  const code = normalizeCurrency(currency);
  const rate = rateFor(code, table.rates);
  const convertedAmount = roundMajorAmount(baseAmount * rate, code);
  return {
    baseCurrency: BASE_CURRENCY,
    currency: code,
    rate,
    asOf: table.asOf,
    source: table.source,
    baseAmount,
    convertedAmount,
    stripeAmount: toStripeMinorUnits(convertedAmount, code),
  };
}

export function formatConvertedMoney(
  baseAmount: number,
  currency: string,
  locale = "en-AU",
  rates: Record<string, number> = FALLBACK_RATES_FROM_AUD,
): string {
  const quote = convertAudAmount(baseAmount, currency, { rates, asOf: "fallback", source: "fallback" });
  const digits = displayFractionDigits(quote.currency);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: quote.currency,
    currencyDisplay: quote.currency === "AUD" ? "symbol" : "code",
    minimumFractionDigits: Number.isInteger(quote.convertedAmount) && digits < 3 ? 0 : digits,
    maximumFractionDigits: digits,
  }).format(quote.convertedAmount);
}
