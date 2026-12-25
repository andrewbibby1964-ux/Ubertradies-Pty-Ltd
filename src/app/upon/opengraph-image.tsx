import { uponOgCard } from "@/lib/og-card";
import { renderOgImage } from "@/lib/og-image";

export const runtime = "nodejs";
export const alt = "10% of Uber Tradies proceeds to UPON — UBERTRADIES PTY LTD";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function UponOpenGraphImage() {
  return renderOgImage(uponOgCard());
}
