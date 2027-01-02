import { SEO_REGION_LANDINGS, SEO_TRADE_LANDINGS, seoRegionPath, seoTradePath } from "./seo-landings";
import { SITE_URL } from "./seo";

export const CAMPAIGN_DESTINATIONS = ["home", "job", "register", "trade", "region"] as const;
export type CampaignDestination = (typeof CAMPAIGN_DESTINATIONS)[number];

export const CAMPAIGN_CHANNELS = [
  "google",
  "facebook",
  "instagram",
  "linkedin",
  "youtube",
  "radio",
  "newspaper",
  "flyer",
  "ute",
  "whatsapp",
  "email",
  "partner",
] as const;
export type CampaignChannel = (typeof CAMPAIGN_CHANNELS)[number];

export const CHANNEL_UTM: Record<CampaignChannel, { source: string; medium: string }> = {
  google: { source: "google", medium: "cpc" },
  facebook: { source: "facebook", medium: "social" },
  instagram: { source: "instagram", medium: "social" },
  linkedin: { source: "linkedin", medium: "social" },
  youtube: { source: "youtube", medium: "video" },
  radio: { source: "radio", medium: "radio" },
  newspaper: { source: "newspaper", medium: "print" },
  flyer: { source: "flyer", medium: "print" },
  ute: { source: "ute", medium: "qr" },
  whatsapp: { source: "whatsapp", medium: "messaging" },
  email: { source: "email", medium: "email" },
  partner: { source: "partner", medium: "partner" },
};

export const DEFAULT_CAMPAIGN_NAME = "sydney-launch";
export const DEFAULT_TRADE_SLUG = SEO_TRADE_LANDINGS[0]?.slug ?? "plumber";
export const DEFAULT_REGION_SLUG = SEO_REGION_LANDINGS[0]?.slug ?? "sydney";

export function sanitizeCampaignName(value: string): string {
  const cleaned = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return cleaned || DEFAULT_CAMPAIGN_NAME;
}

export function campaignDestinationPath(
  destination: CampaignDestination,
  options?: { tradeSlug?: string; regionSlug?: string },
): string {
  switch (destination) {
    case "home":
      return "/";
    case "job":
      return "/jobs/new";
    case "register":
      return "/register";
    case "trade": {
      const slug = options?.tradeSlug && SEO_TRADE_LANDINGS.some((item) => item.slug === options.tradeSlug)
        ? options.tradeSlug
        : DEFAULT_TRADE_SLUG;
      return seoTradePath(slug);
    }
    case "region": {
      const slug = options?.regionSlug && SEO_REGION_LANDINGS.some((item) => item.slug === options.regionSlug)
        ? options.regionSlug
        : DEFAULT_REGION_SLUG;
      return seoRegionPath(slug);
    }
    default: {
      const exhaustive: never = destination;
      return exhaustive;
    }
  }
}

export function buildCampaignUrl(input: {
  destination: CampaignDestination;
  channel: CampaignChannel;
  campaign: string;
  tradeSlug?: string;
  regionSlug?: string;
}): string {
  const path = campaignDestinationPath(input.destination, {
    tradeSlug: input.tradeSlug,
    regionSlug: input.regionSlug,
  });
  const url = new URL(path === "/" ? SITE_URL : `${SITE_URL}${path}`);
  const utm = CHANNEL_UTM[input.channel];
  url.searchParams.set("utm_source", utm.source);
  url.searchParams.set("utm_medium", utm.medium);
  url.searchParams.set("utm_campaign", sanitizeCampaignName(input.campaign));
  return url.toString();
}

export function isCampaignDestination(value: string): value is CampaignDestination {
  return (CAMPAIGN_DESTINATIONS as readonly string[]).includes(value);
}

export function isCampaignChannel(value: string): value is CampaignChannel {
  return (CAMPAIGN_CHANNELS as readonly string[]).includes(value);
}
