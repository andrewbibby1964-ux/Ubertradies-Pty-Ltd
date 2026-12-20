import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import config from "../../vite.config";

describe("route canonical pages", () => {
  it("generates and routes a canonical page for every sitemap entry", () => {
    const root = resolve(import.meta.dirname, "../..");
    const sitemap = readFileSync(resolve(root, "client/public/sitemap.xml"), "utf8");
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    const index = readFileSync(resolve(root, "client/index.html"), "utf8");
    const vercel = JSON.parse(readFileSync(resolve(root, "vercel.json"), "utf8"));
    const source = vercel.rewrites[0].source as string;
    const pages = source.slice(source.indexOf("(") + 1, source.lastIndexOf(")")).split("|");
    const emitted: Array<{ fileName: string; source: string }> = [];
    const plugin = (config.plugins as any[]).find((item) => item.name === "route-canonical-pages");

    plugin.generateBundle.handler.call(
      { emitFile: (file: { fileName: string; source: string }) => emitted.push(file) },
      {},
      { "index.html": { type: "asset", source: index } }
    );

    expect(vercel.rewrites[0].destination).toBe("/:page.html");
    expect(pages.sort()).toEqual(urls.slice(1).map((url) => new URL(url).pathname.slice(1)).sort());
    expect(emitted).toHaveLength(pages.length);
    for (const url of urls.slice(1)) {
      const file = emitted.find((item) => item.fileName === `${new URL(url).pathname.slice(1)}.html`);
      expect(file?.source).toContain(`<link rel="canonical" href="${url}"`);
    }
    expect(index).toContain(`<link rel="canonical" href="${urls[0]}"`);
  });
});
