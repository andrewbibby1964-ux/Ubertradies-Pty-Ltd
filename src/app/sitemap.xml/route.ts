import { buildSitemapEntries } from "@/lib/sitemap-entries";
import { serializeSitemapXml } from "@/lib/sitemap-xml";

export const dynamic = "force-dynamic";

export async function GET() {
  const xml = serializeSitemapXml(await buildSitemapEntries());
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
