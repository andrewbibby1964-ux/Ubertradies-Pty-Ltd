import { homeOgCard } from "@/lib/og-card";
import { renderOgImage } from "@/lib/og-image";

export const runtime = "nodejs";
export const alt = "UBERTRADIES PTY LTD — Local & Global Trades, Skills & Professions";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  return renderOgImage(homeOgCard());
}
