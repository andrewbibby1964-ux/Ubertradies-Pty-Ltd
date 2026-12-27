import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/dashboard", "/tradie/", "/customer/", "/clients/", "/offline"],
    },
    sitemap: "https://ubertradies.site/sitemap.xml",
    host: "https://ubertradies.site",
  };
}
