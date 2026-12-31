import { notFound } from "next/navigation";
import { RegionLandingView } from "@/components/SeoLandingView";
import {
  SEO_REGION_SLUGS,
  regionLandingJsonLd,
  regionLandingMetadata,
  seoRegionLanding,
} from "@/lib/seo-landings";
import { localeFromPageSearch } from "@/lib/page-locale";

export const dynamicParams = false;

export function generateStaticParams() {
  return SEO_REGION_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const landing = seoRegionLanding((await params).slug);
  if (!landing) return {};
  return regionLandingMetadata(landing, await localeFromPageSearch(searchParams));
}

export default async function RegionLandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const landing = seoRegionLanding((await params).slug);
  if (!landing) notFound();
  return <RegionLandingView landing={landing} jsonLd={regionLandingJsonLd(landing)} />;
}
