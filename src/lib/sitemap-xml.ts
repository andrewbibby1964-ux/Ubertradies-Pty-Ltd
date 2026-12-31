import { decodeXmlEntities, escapeXml } from "./xml";

export type SitemapChangeFrequency =
  | "always"
  | "hourly"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly"
  | "never";

export type SitemapXmlEntry = {
  url: string;
  lastModified?: Date | string;
  changeFrequency?: SitemapChangeFrequency;
  priority?: number;
  languages?: Record<string, string>;
};

function serializeLastModified(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

export function serializeSitemapXml(entries: SitemapXmlEntry[]): string {
  let content = '<?xml version="1.0" encoding="UTF-8"?>\n';
  content +=
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';
  for (const item of entries) {
    content += "<url>\n";
    content += `<loc>${escapeXml(item.url)}</loc>\n`;
    if (item.languages) {
      for (const [hreflang, href] of Object.entries(item.languages)) {
        content += `<xhtml:link rel="alternate" hreflang="${escapeXml(hreflang)}" href="${escapeXml(href)}" />\n`;
      }
    }
    if (item.lastModified) {
      content += `<lastmod>${escapeXml(serializeLastModified(item.lastModified))}</lastmod>\n`;
    }
    if (item.changeFrequency) {
      content += `<changefreq>${escapeXml(item.changeFrequency)}</changefreq>\n`;
    }
    if (typeof item.priority === "number") {
      content += `<priority>${escapeXml(String(item.priority))}</priority>\n`;
    }
    content += "</url>\n";
  }
  content += "</urlset>\n";
  return content;
}

export function extractSitemapLocs(xml: string): string[] {
  return [...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)]
    .map((match) => decodeXmlEntities(match[1].trim()))
    .filter(Boolean);
}
