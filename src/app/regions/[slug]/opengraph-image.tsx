import { homeOgCard, regionOgCard } from "@/lib/og-card";
import { renderOgImage } from "@/lib/og-image";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Uber Tradies region guide — Local & Global Trades, Skills & Professions";

export default async function RegionOpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const card = regionOgCard((await params).slug) ?? homeOgCard();
  return renderOgImage(card);
}
