import type { MetadataRoute } from "next";
import { TRADES } from "@/lib/constants";
import { listTradies } from "@/lib/queries";
import { PUBLIC_SITEMAP_PATHS, SITE_LAST_MODIFIED, SITE_URL } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date(SITE_LAST_MODIFIED);
  const staticEntries: MetadataRoute.Sitemap = PUBLIC_SITEMAP_PATHS.map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));
  const tradeEntries: MetadataRoute.Sitemap = TRADES.map((trade) => ({
    url: `${SITE_URL}/tradies?trade=${trade.slug}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.6,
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

  return [...staticEntries, ...tradeEntries, ...profileEntries];
}
