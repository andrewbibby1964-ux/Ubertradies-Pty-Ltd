import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { extractLocs } from "../../scripts/submit-indexnow.mjs";
import { tradiesDirectoryPath } from "./seo.ts";
import { extractSitemapLocs, serializeSitemapXml } from "./sitemap-xml.ts";
import { hasUnescapedXmlMarkup } from "./xml.ts";

const sitemapEntriesSource = readFileSync(new URL("./sitemap-entries.ts", import.meta.url), "utf8");
const sitemapRouteSource = readFileSync(new URL("../app/sitemap.xml/route.ts", import.meta.url), "utf8");

const SAMPLE_ENTRIES = [
  { url: "https://ubertradies.site", lastModified: new Date("2026-12-25T00:00:00.000Z"), changeFrequency: "daily" as const, priority: 1 },
  {
    url: `https://ubertradies.site${tradiesDirectoryPath({ country: "Australia", state: "NSW" })}`,
    lastModified: new Date("2026-12-25T00:00:00.000Z"),
    changeFrequency: "weekly" as const,
    priority: 0.55,
  },
  {
    url: `https://ubertradies.site${tradiesDirectoryPath({ trade: "electrical", region: "Auckland" })}`,
    lastModified: "2026-12-25T00:00:00.000Z",
    changeFrequency: "weekly" as const,
    priority: 0.6,
  },
  {
    url: "https://ubertradies.site/search?q=pools&spas",
    lastModified: "2026-12-25T00:00:00.000Z",
    changeFrequency: "weekly" as const,
    priority: 0.4,
  },
];

function parseSitemapWithElementTree(xml: string): string[] {
  const script = `
from xml.etree import ElementTree as ET
import sys
root = ET.fromstring(sys.stdin.buffer.read())
ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
locs = root.findall("sm:url/sm:loc", ns)
if not locs:
    raise SystemExit("sitemap contained no loc entries")
for loc in locs:
    text = loc.text or ""
    if not text.startswith("https://"):
        raise SystemExit(f"invalid loc: {text}")
print("\\n".join((loc.text or "") for loc in locs))
`;
  const result = spawnSync("python3", ["-c", script], {
    input: xml,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || "strict XML parse failed");
  }
  return result.stdout.split("\n").map((line) => line.trim()).filter(Boolean);
}

describe("Sitemap XML escaping", () => {
  it("serializes query-string loc values as well-formed XML", () => {
    const xml = serializeSitemapXml(SAMPLE_ENTRIES);
    assert.match(xml, /country=Australia&amp;state=NSW/);
    assert.match(xml, /trade=electrical&amp;region=Auckland/);
    assert.doesNotMatch(xml, /country=Australia&state=NSW/);
    assert.equal(hasUnescapedXmlMarkup(xml.replace(/<[^>]+>/g, "")), false);

    const parsed = parseSitemapWithElementTree(xml);
    assert.deepEqual(parsed, SAMPLE_ENTRIES.map((entry) => entry.url));
    for (const loc of parsed) {
      assert.equal(loc.startsWith("https://ubertradies.site"), true, loc);
      assert.doesNotMatch(loc, /&amp;/);
    }
  });

  it("round-trips escaped loc values for IndexNow", () => {
    const xml = serializeSitemapXml(SAMPLE_ENTRIES);
    const decoded = extractSitemapLocs(xml);
    assert.deepEqual(decoded, SAMPLE_ENTRIES.map((entry) => entry.url));
    assert.deepEqual(extractLocs(xml), SAMPLE_ENTRIES.map((entry) => entry.url));
    assert.equal(
      extractLocs("<loc>https://ubertradies.site/tradies?country=Australia&amp;state=NSW</loc>")[0],
      "https://ubertradies.site/tradies?country=Australia&state=NSW",
    );
  });

  it("serves the escaped serializer from the sitemap.xml route", () => {
    assert.match(sitemapRouteSource, /serializeSitemapXml/);
    assert.match(sitemapRouteSource, /buildSitemapEntries/);
    assert.match(sitemapEntriesSource, /tradiesDirectoryPath\(\{ country: "Australia", state: state.code \}\)/);
    assert.match(sitemapEntriesSource, /specialtyEntries/);
    assert.match(sitemapEntriesSource, /seoTradeEntries/);
  });
});
