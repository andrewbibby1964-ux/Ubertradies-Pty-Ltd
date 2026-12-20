import type { MetadataRoute } from "next";
import { TRADES } from "@/lib/constants";

const paths = [
  "/",
  "/tradies",
  "/categories",
  "/advertise",
  "/how-it-works",
  "/markets",
  "/jobs/new",
  "/payments",
  "/pathways",
  "/readiness",
  "/safety",
  "/secretary",
  "/launch-status",
  "/register",
  "/login",
  "/terms",
  "/privacy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...paths.map((path) => ({
      url: `https://ubertradies.site${path === "/" ? "" : path}`,
      changeFrequency: path === "/" ? ("daily" as const) : ("weekly" as const),
      priority: path === "/" ? 1 : 0.7,
    })),
    ...TRADES.map((trade) => ({
      url: `https://ubertradies.site/tradies?trade=${trade.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
