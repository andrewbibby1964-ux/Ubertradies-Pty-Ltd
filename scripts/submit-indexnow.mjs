#!/usr/bin/env node
/**
 * Submit public Uber Tradies sitemap URLs to IndexNow after deploy.
 * Do not run this from the unit-test suite.
 */
const INDEXNOW_KEY = "ubertradies-site-indexnow-key";
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const INDEXNOW_HOST = "ubertradies.site";
const SITEMAP_URL = "https://ubertradies.site/sitemap.xml";

function extractLocs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map((match) => match[1].trim()).filter(Boolean);
}

async function main() {
  if (process.env.npm_lifecycle_event === "test" || process.env.NODE_TEST_CONTEXT) {
    throw new Error("submit-indexnow.mjs must not run during tests");
  }
  const sitemapResponse = await fetch(SITEMAP_URL);
  if (!sitemapResponse.ok) {
    throw new Error(`Could not fetch sitemap: ${sitemapResponse.status}`);
  }
  const urlList = extractLocs(await sitemapResponse.text());
  if (urlList.length === 0) {
    throw new Error("Sitemap contained no URLs");
  }
  const payload = {
    host: INDEXNOW_HOST,
    key: INDEXNOW_KEY,
    keyLocation: `https://ubertradies.site/${INDEXNOW_KEY}.txt`,
    urlList,
  };
  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const body = await response.text();
  console.log(`IndexNow status ${response.status} for ${urlList.length} URLs`);
  if (body) console.log(body);
  if (!response.ok && response.status !== 202) {
    process.exitCode = 1;
  }
}

const invokedDirectly = process.argv[1] && process.argv[1].endsWith("submit-indexnow.mjs");
if (invokedDirectly) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
