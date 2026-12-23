import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Uber Tradies",
    short_name: "Uber Tradies",
    description: "Uber Tradies local and international marketplace for trades, labour, training and professional services. Operated by UBERTRADIES PTY LTD.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4efe6",
    theme_color: "#1b5e45",
    lang: "en-AU",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
