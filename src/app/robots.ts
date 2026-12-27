import type { MetadataRoute } from "next";

const PUBLIC_CRAWLERS = [
  "*",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "Bingbot",
  "Googlebot",
] as const;

const DISALLOW_PATHS = [
  "/api/",
  "/dashboard",
  "/admin",
  "/pricing",
  "/credits",
  "/payments",
  "/benchmarks",
  "/advertise",
  "/tradie/",
  "/customer/",
  "/clients/",
  "/offline",
] as const;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: PUBLIC_CRAWLERS.map((userAgent) => ({
      userAgent,
      allow: ["/", "/llms.txt"],
      disallow: [...DISALLOW_PATHS],
    })),
    sitemap: "https://ubertradies.site/sitemap.xml",
    host: "https://ubertradies.site",
  };
}
