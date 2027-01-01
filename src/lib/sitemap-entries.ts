import { AUSTRALIAN_STATES, LIVE_COUNTRIES, LIVE_REGIONS, TRADES, countryForRegion, regionsForState } from "./constants";
import { listDirectoryCoverage, listTradies } from "./queries";
import { tradiePublicPath } from "./tradie-urls";
import {
  PUBLIC_SITEMAP_PATHS,
  SITEMAP_PRIORITIES,
  SITE_LAST_MODIFIED,
  SITE_URL,
  tradiesDirectoryPath,
} from "./seo";
import { hreflangLanguages, isHreflangPath } from "./language-urls";
import { CATEGORY_PAGES, categoryPagePath } from "./category-pages";
import { LOCAL_LANDINGS, localLandingPathFor } from "./local-landings";
import { SEO_REGION_LANDINGS, SEO_TRADE_LANDINGS, seoRegionPath, seoTradePath } from "./seo-landings";
import type { SitemapXmlEntry } from "./sitemap-xml";
import { SPECIALTIES, specialtyPath } from "./specialties";

export async function buildSitemapEntries(): Promise<SitemapXmlEntry[]> {
  const lastModified = new Date(SITE_LAST_MODIFIED);
  const staticEntries: SitemapXmlEntry[] = PUBLIC_SITEMAP_PATHS.map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: path === "/" || path === "/tradies" || path === "/jobs" || path === "/jobs/new" ? "daily" : "weekly",
    priority: SITEMAP_PRIORITIES[path],
    languages: isHreflangPath(path) ? hreflangLanguages(path) : undefined,
  }));
  const seoTradeEntries: SitemapXmlEntry[] = SEO_TRADE_LANDINGS.map((landing) => ({
    url: `${SITE_URL}${seoTradePath(landing.slug)}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.75,
  }));
  const specialtyEntries: SitemapXmlEntry[] = SPECIALTIES.filter(
    (item) => !SEO_TRADE_LANDINGS.some((landing) => landing.slug === item.slug),
  ).map((item) => ({
    url: `${SITE_URL}${specialtyPath(item.slug)}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.7,
  }));
  const seoRegionEntries: SitemapXmlEntry[] = SEO_REGION_LANDINGS.map((landing) => {
    const path = seoRegionPath(landing.slug);
    return {
      url: `${SITE_URL}${path}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.75,
      languages: isHreflangPath(path) ? hreflangLanguages(path) : undefined,
    };
  });
  const categoryEntries: SitemapXmlEntry[] = CATEGORY_PAGES.map((page) => ({
    url: `${SITE_URL}${categoryPagePath(page.slug)}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.74,
  }));
  const localLandingEntries: SitemapXmlEntry[] = [];
  for (const landing of LOCAL_LANDINGS) {
    try {
      const tradies = await listTradies({ trade: landing.catalogSlug, region: landing.region });
      if (tradies.length === 0) continue;
    } catch {
      continue;
    }
    localLandingEntries.push({
      url: `${SITE_URL}${localLandingPathFor(landing)}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.72,
    });
  }
  let liveTradies: Awaited<ReturnType<typeof listTradies>> = [];
  let coverage = { trades: new Set<string>(), regions: new Set<string>(), countries: new Set<string>() };
  try {
    [liveTradies, coverage] = await Promise.all([listTradies({}), listDirectoryCoverage()]);
  } catch {
    liveTradies = [];
  }
  // Directory filters with no live providers are empty pages, so search engines should not be sent to them.
  const { trades: liveTrades, regions: liveRegions } = coverage;
  const liveCountries = new Set([...coverage.countries, ...[...liveRegions].map((region) => countryForRegion(region))]);
  const tradeEntries: SitemapXmlEntry[] = TRADES.filter((trade) => liveTrades.has(trade.slug)).map((trade) => ({
    url: `${SITE_URL}${tradiesDirectoryPath({ trade: trade.slug })}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.6,
  }));
  const countryEntries: SitemapXmlEntry[] = LIVE_COUNTRIES.filter((country) => liveCountries.has(country)).map((country) => ({
    url: `${SITE_URL}${tradiesDirectoryPath({ country })}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.55,
  }));
  const stateEntries: SitemapXmlEntry[] = AUSTRALIAN_STATES.filter((state) =>
    regionsForState(state.code).some((region) => liveRegions.has(region)),
  ).map((state) => ({
    url: `${SITE_URL}${tradiesDirectoryPath({ country: "Australia", state: state.code })}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.55,
  }));
  const regionEntries: SitemapXmlEntry[] = LIVE_REGIONS.filter((region) => liveRegions.has(region)).map((region) => ({
    url: `${SITE_URL}${tradiesDirectoryPath({ region })}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.55,
  }));

  const profileEntries: SitemapXmlEntry[] = liveTradies.map((tradie) => ({
    url: `${SITE_URL}${tradiePublicPath(tradie.id, tradie.business_name)}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  return [
    ...staticEntries,
    ...seoTradeEntries,
    ...specialtyEntries,
    ...seoRegionEntries,
    ...categoryEntries,
    ...localLandingEntries,
    ...tradeEntries,
    ...countryEntries,
    ...stateEntries,
    ...regionEntries,
    ...profileEntries,
  ];
}
