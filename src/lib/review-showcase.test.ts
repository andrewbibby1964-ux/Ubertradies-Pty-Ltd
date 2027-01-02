import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { reviewerFirstNameInitial, showcaseVisible, MIN_HOMEPAGE_REVIEWS } from "./review-showcase.ts";

const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const profile = readFileSync(new URL("../app/tradies/[id]/page.tsx", import.meta.url), "utf8");
const listen = readFileSync(new URL("../components/ListenButton.tsx", import.meta.url), "utf8");
const search = readFileSync(new URL("../components/HomeQuickSearch.tsx", import.meta.url), "utf8");
const job = readFileSync(new URL("../app/jobs/new/page.tsx", import.meta.url), "utf8");
const tiles = readFileSync(new URL("../components/HomeTradeTiles.tsx", import.meta.url), "utf8");
const videos = readFileSync(new URL("../components/DemoVideos.tsx", import.meta.url), "utf8");

describe("Review showcase, visuals, and listen controls", () => {
  it("shows only first name and initial and hides thin review sets", () => {
    assert.equal(reviewerFirstNameInitial("Alex Morgan"), "Alex M.");
    assert.equal(reviewerFirstNameInitial("Sam"), "Sam");
    assert.equal(showcaseVisible(2, MIN_HOMEPAGE_REVIEWS), false);
    assert.equal(showcaseVisible(3, MIN_HOMEPAGE_REVIEWS), true);
    assert.match(home, /ReviewShowcase/);
    assert.match(profile, /ReviewShowcase/);
    assert.match(home, /MIN_HOMEPAGE_REVIEWS/);
    assert.match(home, /showcase.reviewCount/);
    const showcase = readFileSync(new URL("./review-showcase.ts", import.meta.url), "utf8");
    assert.match(showcase, /interval '14 days'/);
    assert.match(showcase, /pr.published_at is not null/);
    assert.doesNotMatch(showcase, /row.comment\);/);
  });

  it("adds listen, dictation, trade tiles, and video transcripts", () => {
    assert.match(listen, /speechSynthesis/);
    assert.match(listen, /en-AU/);
    assert.match(listen, /pauseListen/);
    assert.match(listen, /stopListen/);
    assert.match(search, /VoiceDictateButton/);
    assert.match(job, /VoiceDictateButton/);
    assert.match(tiles, /next\/image/);
    assert.match(tiles, /alt=/);
    assert.match(videos, /Transcript/);
  });
});
