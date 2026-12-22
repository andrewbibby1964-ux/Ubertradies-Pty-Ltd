export const DEFAULT_MAX_QUOTES = 3;
export const MAX_QUOTE_LIMIT = 10;

export function normalizeMaxQuotes(allowMoreQuotes: boolean, requested?: number | null): number {
  if (!allowMoreQuotes) return DEFAULT_MAX_QUOTES;
  const value = typeof requested === "number" && Number.isFinite(requested) ? Math.floor(requested) : DEFAULT_MAX_QUOTES + 1;
  return Math.min(MAX_QUOTE_LIMIT, Math.max(DEFAULT_MAX_QUOTES + 1, value));
}

export function quoteLimitCopy(maxQuotes: number, quoteCount?: number | null): string {
  const used = quoteCount ?? 0;
  const remaining = Math.max(0, maxQuotes - used);
  if (maxQuotes === DEFAULT_MAX_QUOTES) {
    return `This job accepts up to 3 quotes unless the client asks for more. ${remaining} quote place${remaining === 1 ? "" : "s"} remaining.`;
  }
  return `The client asked for up to ${maxQuotes} quotes. ${remaining} quote place${remaining === 1 ? "" : "s"} remaining.`;
}
