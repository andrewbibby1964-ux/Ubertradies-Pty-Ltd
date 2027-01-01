export const DEFAULT_MAX_QUOTES = 3;
export const MAX_QUOTE_LIMIT = 10;
export const MORE_QUOTES_STEP = 3;

export function normalizeMaxQuotes(allowMoreQuotes: boolean, requested?: number | null): number {
  if (!allowMoreQuotes) return DEFAULT_MAX_QUOTES;
  const value = typeof requested === "number" && Number.isFinite(requested) ? Math.floor(requested) : DEFAULT_MAX_QUOTES + 1;
  return Math.min(MAX_QUOTE_LIMIT, Math.max(DEFAULT_MAX_QUOTES + 1, value));
}

export function quotePlacesRemaining(maxQuotes: number, quoteCount?: number | null): number {
  return Math.max(0, maxQuotes - (quoteCount ?? 0));
}

export function quotePlacesCopy(maxQuotes: number, quoteCount?: number | null): string {
  const remaining = quotePlacesRemaining(maxQuotes, quoteCount);
  return `${remaining} quote place${remaining === 1 ? "" : "s"} remaining.`;
}

export function nextMaxQuotes(currentMax: number): number {
  return Math.min(MAX_QUOTE_LIMIT, currentMax + MORE_QUOTES_STEP);
}

export function jobAcceptsQuotes(status: string): boolean {
  return status === "Open" || status === "Quoted";
}

export function canOfferMoreQuotes(input: {
  status: string;
  maxQuotes?: number | null;
  quoteCount?: number | null;
}): boolean {
  const maxQuotes = input.maxQuotes ?? DEFAULT_MAX_QUOTES;
  if (!jobAcceptsQuotes(input.status)) return false;
  if (maxQuotes >= MAX_QUOTE_LIMIT) return false;
  return quotePlacesRemaining(maxQuotes, input.quoteCount) <= 1;
}

export function quoteLimitCopy(maxQuotes: number, quoteCount?: number | null): string {
  const remaining = quotePlacesRemaining(maxQuotes, quoteCount);
  const places = quotePlacesCopy(maxQuotes, quoteCount);
  if (remaining === 0) {
    if (maxQuotes >= MAX_QUOTE_LIMIT) {
      return `This job already has the maximum of ${MAX_QUOTE_LIMIT} quotes. ${places}`;
    }
    if (maxQuotes === DEFAULT_MAX_QUOTES) {
      return `This job already has 3 quotes. The client can ask for more quotes if they want them. ${places}`;
    }
    return `This job already has the ${maxQuotes} quotes the client asked for. The client can ask for more quotes if they want them. ${places}`;
  }
  if (maxQuotes === DEFAULT_MAX_QUOTES) {
    return `This job accepts up to 3 quotes unless the client asks for more. ${places}`;
  }
  return `The client asked for up to ${maxQuotes} quotes. ${places}`;
}

export function customerQuoteLimitCopy(maxQuotes: number, quoteCount?: number | null): string {
  const used = quoteCount ?? 0;
  const remaining = quotePlacesRemaining(maxQuotes, quoteCount);
  const places = quotePlacesCopy(maxQuotes, quoteCount);
  if (maxQuotes >= MAX_QUOTE_LIMIT && remaining === 0) {
    return `You have received ${used} quotes. This job is at the maximum of ${MAX_QUOTE_LIMIT} quotes. ${places}`;
  }
  if (remaining === 0) {
    return `You have received ${used} quotes. You can get more quotes if you want them. ${places}`;
  }
  if (remaining === 1) {
    return `You have received ${used} of ${maxQuotes} quotes. ${places}`;
  }
  return `This job accepts up to ${maxQuotes} quotes. ${places}`;
}

export function quoteLimitReachedNotice(quoteCount: number, maxQuotes: number): string {
  if (maxQuotes >= MAX_QUOTE_LIMIT) {
    return `You've received ${quoteCount} quotes. This job is at the maximum of ${MAX_QUOTE_LIMIT} quotes`;
  }
  return `You've received ${quoteCount} quotes. You can get more quotes if you want them`;
}
