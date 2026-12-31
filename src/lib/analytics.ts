export const ANALYTICS_EVENTS = [
  "customer_registration",
  "tradie_registration",
  "job_posted",
  "quote_accepted",
  "job_completed",
] as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[number];

export function isAnalyticsEventName(value: unknown): value is AnalyticsEventName {
  return ANALYTICS_EVENTS.includes(value as AnalyticsEventName);
}

export function analyticsPayload(event: AnalyticsEventName): { event: AnalyticsEventName } {
  return { event };
}

export function trackMarketplaceEvent(event: AnalyticsEventName): void {
  if (typeof window === "undefined") return;
  const dataLayer = (window as Window & { dataLayer?: Array<Record<string, string>> }).dataLayer;
  if (!Array.isArray(dataLayer)) return;
  dataLayer.push(analyticsPayload(event));
}
