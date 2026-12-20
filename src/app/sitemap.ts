import type { MetadataRoute } from "next";

const paths = [
  "/",
  "/tradies",
  "/categories",
  "/how-it-works",
  "/markets",
  "/jobs/new",
  "/payments",
  "/pathways",
  "/safety",
  "/secretary",
  "/launch-status",
  "/register",
  "/login",
  "/terms",
  "/privacy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: `https://ubertradies.site${path === "/" ? "" : path}`,
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
