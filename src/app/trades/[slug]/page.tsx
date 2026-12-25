import { notFound } from "next/navigation";
import { TradeLandingView } from "@/components/SeoLandingView";
import {
  SEO_TRADE_SLUGS,
  seoTradeLanding,
  tradeLandingJsonLd,
  tradeLandingMetadata,
} from "@/lib/seo-landings";

export const dynamicParams = false;

export function generateStaticParams() {
  return SEO_TRADE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const landing = seoTradeLanding((await params).slug);
  if (!landing) return {};
  return tradeLandingMetadata(landing);
}

export default async function TradeLandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const landing = seoTradeLanding((await params).slug);
  if (!landing) notFound();
  return <TradeLandingView landing={landing} jsonLd={tradeLandingJsonLd(landing)} />;
}
