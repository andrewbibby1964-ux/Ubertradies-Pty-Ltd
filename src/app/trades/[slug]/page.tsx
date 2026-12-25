import { notFound } from "next/navigation";
import { SpecialtyLandingView } from "@/components/SpecialtyLandingView";
import { TradeLandingView } from "@/components/SeoLandingView";
import { seoTradeLanding, tradeLandingJsonLd, tradeLandingMetadata } from "@/lib/seo-landings";
import {
  TRADE_LANDING_SLUGS,
  specialtyBySlug,
  specialtyLandingJsonLd,
  specialtyLandingMetadata,
} from "@/lib/specialties";

export const dynamicParams = false;

export function generateStaticParams() {
  return TRADE_LANDING_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const landing = seoTradeLanding(slug);
  if (landing) return tradeLandingMetadata(landing);
  const specialty = specialtyBySlug(slug);
  if (!specialty) return {};
  return specialtyLandingMetadata(specialty);
}

export default async function TradeLandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const landing = seoTradeLanding(slug);
  if (landing) return <TradeLandingView landing={landing} jsonLd={tradeLandingJsonLd(landing)} />;
  const specialty = specialtyBySlug(slug);
  if (!specialty) notFound();
  return <SpecialtyLandingView specialty={specialty} jsonLd={specialtyLandingJsonLd(specialty)} />;
}
