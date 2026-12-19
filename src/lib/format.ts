export function money(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  const n = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(n)) return "—";
  return new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(n);
}

export function moneyRange(min: string | number | null, max: string | number | null): string {
  if (min == null && max == null) return "Budget on request";
  if (min != null && max != null) return `${money(min)} – ${money(max)}`;
  if (min != null) return `From ${money(min)}`;
  return `Up to ${money(max)}`;
}

export function rateRange(min: string | number | null, max: string | number | null): string {
  if (min == null && max == null) return "Rates on request";
  if (min != null && max != null) return `${money(min)}–${money(max)}/hr`;
  if (min != null) return `From ${money(min)}/hr`;
  return `Up to ${money(max)}/hr`;
}

const AU_TIME = { timeZone: "Australia/Sydney" } as const;

export function formatDate(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-AU", { dateStyle: "medium", ...AU_TIME }).format(d);
}

export function formatDateTime(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-AU", { dateStyle: "medium", timeStyle: "short", ...AU_TIME }).format(d);
}

export function stars(rating: string | number): string {
  const n = typeof rating === "number" ? rating : Number(rating);
  if (!n) return "No reviews yet";
  return `${n.toFixed(1)} ★`;
}
