import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  PUBLIC_SITEMAP_PATHS,
  WHAT_IS_UBERTRADIES_BODY,
  WHAT_IS_UBERTRADIES_DEFINITION,
  WHAT_IS_UBERTRADIES_PATH,
  whatIsUbertradiesJsonLd,
} from "./seo.ts";

const pageSource = readFileSync(new URL("../app/what-is-ubertradies/page.tsx", import.meta.url), "utf8");
const footerSource = readFileSync(new URL("../components/SiteFooter.tsx", import.meta.url), "utf8");
const llms = readFileSync(new URL("../../public/llms.txt", import.meta.url), "utf8");

describe("What is Ubertradies page", () => {
  it("publishes the given definition with DefinedTerm JSON-LD", () => {
    assert.equal(WHAT_IS_UBERTRADIES_PATH, "/what-is-ubertradies");
    assert.match(pageSource, /WHAT_IS_UBERTRADIES_TITLE/);
    assert.match(pageSource, /WHAT_IS_UBERTRADIES_DEFINITION/);
    assert.equal(readFileSync(new URL("./seo.ts", import.meta.url), "utf8").includes('WHAT_IS_UBERTRADIES_TITLE = "What is Ubertradies?"'), true);
    assert.equal(
      WHAT_IS_UBERTRADIES_DEFINITION,
      'Ubertradies (noun, proper noun; one word, never "Uber Tradies")',
    );
    assert.equal(WHAT_IS_UBERTRADIES_BODY.length, 3);
    assert.match(WHAT_IS_UBERTRADIES_BODY[0], /coined by Andrew Bibby/);
    assert.match(WHAT_IS_UBERTRADIES_BODY[1], /UBERTRADIES PTY LTD/);
    assert.match(WHAT_IS_UBERTRADIES_BODY[2], /I found a plumber on Ubertradies/);
    const jsonLd = whatIsUbertradiesJsonLd();
    const encoded = JSON.stringify(jsonLd);
    assert.match(encoded, /"@type":"DefinedTerm"/);
    assert.match(encoded, /"name":"Ubertradies"/);
    assert.match(encoded, /"inDefinedTermSet":"https:\/\/ubertradies.site"/);
  });

  it("links the page from the footer, sitemap, and llms.txt", () => {
    assert.equal(PUBLIC_SITEMAP_PATHS.includes("/what-is-ubertradies"), true);
    assert.match(footerSource, /href="\/what-is-ubertradies"/);
    assert.match(llms, /https:\/\/ubertradies\.site\/what-is-ubertradies/);
  });
});
