import type { MetadataRoute } from "next";
import { AUSTRALIAN_STATES, LIVE_COUNTRIES, LIVE_REGIONS, TRADES } from "@/lib/constants";
import { listTradies } from "@/lib/queries";
import {
  PUBLIC_SITEMAP_PATHS,
  SITEMAP_PRIORITIES,
  SITE_LAST_MODIFIED,
  SITE_URL,
  tradiesDirectoryPath,
} from "@/lib/seo";
import { SEO_REGION_LANDINGS, SEO_TRADE_LANDINGS, seoRegionPath, seoTradePath } from "@/lib/seo-landings";
import { SPECIALTIES, specialtyPath } from "@/lib/specialties";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date(SITE_LAST_MODIFIED);
  const staticEntries: MetadataRoute.Sitemap = PUBLIC_SITEMAP_PATHS.map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: path === "/" || path === "/tradies" || path === "/jobs/new" ? "daily" : "weekly",
    priority: SITEMAP_PRIORITIES[path],
  }));
  const seoTradeEntries: MetadataRoute.Sitemap = SEO_TRADE_LANDINGS.map((landing) => ({
    url: `${SITE_URL}${seoTradePath(landing.slug)}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.75,
  }));
  const specialtyEntries: MetadataRoute.Sitemap = SPECIALTIES.filter(
    (item) => !SEO_TRADE_LANDINGS.some((landing) => landing.slug === item.slug),
  ).map((item) => ({
    url: `${SITE_URL}${specialtyPath(item.slug)}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.7,
  }));
  const seoRegionEntries: MetadataRoute.Sitemap = SEO_REGION_LANDINGS.map((landing) => ({
    url: `${SITE_URL}${seoRegionPath(landing.slug)}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.75,
  }));
  const tradeEntries: MetadataRoute.Sitemap = TRADES.map((trade) => ({
    url: `${SITE_URL}${tradiesDirectoryPath({ trade: trade.slug })}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.6,
  }));
  const countryEntries: MetadataRoute.Sitemap = LIVE_COUNTRIES.map((country) => ({
    url: `${SITE_URL}${tradiesDirectoryPath({ country })}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.55,
  }));
  const stateEntries: MetadataRoute.Sitemap = AUSTRALIAN_STATES.map((state) => ({
    url: `${SITE_URL}${tradiesDirectoryPath({ country: "Australia", state: state.code })}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.55,
  }));
  const regionEntries: MetadataRoute.Sitemap = LIVE_REGIONS.map((region) => ({
    url: `${SITE_URL}${tradiesDirectoryPath({ region })}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.55,
  }));

  let profileEntries: MetadataRoute.Sitemap = [];
  try {
    const tradies = await listTradies({});
    profileEntries = tradies.map((tradie) => ({
      url: `${SITE_URL}/tradies/${tradie.id}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.5,
    }));
  } catch {
    profileEntries = [];
  }

  return [
    ...staticEntries,
    ...seoTradeEntries,
    ...specialtyEntries,
    ...seoRegionEntries,
    ...tradeEntries,
    ...countryEntries,
    ...stateEntries,
    ...regionEntries,
    ...profileEntries,
  ];
}
