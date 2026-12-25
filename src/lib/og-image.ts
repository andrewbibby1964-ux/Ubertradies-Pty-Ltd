import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createElement } from "react";
import { ImageResponse } from "next/og.js";
import { OG_ABN_LINE, OG_OPERATOR, OG_SITE, OG_SIZE, OG_TAGLINE, type OgCardModel } from "./og-card";

async function loadOgFonts() {
  const dir = join(process.cwd(), "src/fonts");
  const [regular, bold] = await Promise.all([
    readFile(join(dir, "Outfit-Regular.ttf")),
    readFile(join(dir, "Outfit-Bold.ttf")),
  ]);
  return [
    { name: "Outfit", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Outfit", data: bold, weight: 700 as const, style: "normal" as const },
  ];
}

function ogCardElement(card: OgCardModel) {
  return createElement(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#12211c",
        color: "#f4efe6",
        padding: "64px 72px",
        fontFamily: "Outfit",
      },
    },
    createElement(
      "div",
      { style: { display: "flex", alignItems: "center", gap: "24px" } },
      createElement(
        "div",
        {
          style: {
            width: "96px",
            height: "96px",
            borderRadius: "24px",
            background: "#e4570e",
            color: "#12211c",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "42px",
            fontWeight: 700,
          },
        },
        "UT",
      ),
      createElement(
        "div",
        { style: { display: "flex", flexDirection: "column" } },
        createElement(
          "div",
          { style: { fontSize: "28px", letterSpacing: "0.08em", fontWeight: 700 } },
          OG_OPERATOR,
        ),
        createElement("div", { style: { fontSize: "22px", opacity: 0.9 } }, OG_ABN_LINE),
      ),
    ),
    createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: "16px" } },
      createElement(
        "div",
        { style: { fontSize: "22px", letterSpacing: "0.12em", textTransform: "uppercase", color: "#e4570e" } },
        card.kicker,
      ),
      createElement(
        "div",
        { style: { fontSize: card.headline.length > 22 ? "64px" : "76px", lineHeight: 1.05, fontWeight: 700 } },
        card.headline,
      ),
      createElement(
        "div",
        { style: { fontSize: "32px", lineHeight: 1.3, maxWidth: "980px" } },
        OG_TAGLINE,
      ),
    ),
    createElement(
      "div",
      {
        style: {
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "26px",
          borderTop: "2px solid #1b5e45",
          paddingTop: "24px",
        },
      },
      createElement("div", { style: { fontWeight: 700 } }, OG_SITE),
      createElement("div", null, OG_ABN_LINE),
    ),
  );
}

export async function renderOgImage(card: OgCardModel): Promise<ImageResponse> {
  const fonts = await loadOgFonts();
  return new ImageResponse(ogCardElement(card), {
    ...OG_SIZE,
    fonts,
  });
}
