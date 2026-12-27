import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Uber Tradies",
    short_name: "Uber Tradies",
    description:
      "Uber Tradies local and international marketplace for trades, labour, training and professional services. Operated by UBERTRADIES PTY LTD.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#f4efe6",
    theme_color: "#1b5e45",
    lang: "en-AU",
    categories: ["business", "lifestyle", "productivity"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Find a Tradie",
        short_name: "Find a Tradie",
        description: "Search listed providers by category, country, and region.",
        url: "/tradies",
        icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Post a Job",
        short_name: "Post a Job",
        description: "Post a request for lawful work.",
        url: "/jobs/new",
        icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Job Alerts",
        short_name: "Job Alerts",
        description: "Set work-area job alerts on a provider profile.",
        url: "/tradie/profile#job-alerts",
        icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Contact",
        short_name: "Contact",
        description: "Official Uber Tradies contacts.",
        url: "/contact",
        icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
