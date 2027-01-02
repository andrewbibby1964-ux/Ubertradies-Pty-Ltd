import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import sharp from "sharp";
import { jpegHasExifMarker, processUploadedPhoto } from "./image-process.ts";
import { captionLooksLikeAddress, sanitizeWorkCaption } from "./work-photos.ts";

const uploadApi = readFileSync(new URL("../app/api/tradie/photos/route.ts", import.meta.url), "utf8");
const pairApi = readFileSync(new URL("../app/api/tradie/work-pairs/route.ts", import.meta.url), "utf8");
const photoFile = readFileSync(new URL("../app/api/photos/[id]/route.ts", import.meta.url), "utf8");
const ownerPhotoFile = readFileSync(new URL("../app/api/tradie/photos/[id]/route.ts", import.meta.url), "utf8");
const queries = readFileSync(new URL("./queries.ts", import.meta.url), "utf8");
const store = readFileSync(new URL("./work-photo-store.ts", import.meta.url), "utf8");
const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const profile = readFileSync(new URL("../app/tradies/[id]/page.tsx", import.meta.url), "utf8");
const gallery = readFileSync(new URL("../components/BeforeAfterGallery.tsx", import.meta.url), "utf8");
const strip = readFileSync(new URL("../components/RecentWorkStrip.tsx", import.meta.url), "utf8");
const migration = readFileSync(new URL("../../migrations/054_blind_reviews_and_work_pairs.sql", import.meta.url), "utf8");

describe("Before and after job photos", () => {
  it("escapes captions, strips contact details, and hides street addresses", () => {
    assert.equal(sanitizeWorkCaption(`  Kitchen <script>alert(1)</script>  `), "Kitchen alert(1)");
    assert.match(sanitizeWorkCaption("Call 0412 345 678 after the job"), /\[contact hidden\]/);
    assert.equal(sanitizeWorkCaption("Phone +61 412 345 678"), "Phone [contact hidden]");
    assert.equal(sanitizeWorkCaption("Call (02) 9876 5432 today"), "Call [contact hidden] today");
    assert.equal(sanitizeWorkCaption("Phone +61 412 345 678").includes("678"), false);
    assert.equal(sanitizeWorkCaption("Email alice@example.com."), "Email [contact hidden].");
    assert.equal(sanitizeWorkCaption("Write to bob@example.com.au."), "Write to [contact hidden].");
    assert.equal(sanitizeWorkCaption("Retile at 12 Smith Street"), "Retile at [address hidden]");
    assert.equal(sanitizeWorkCaption("Retile at 12 Smith St"), "Retile at [address hidden]");
    assert.equal(sanitizeWorkCaption("Fence along 8 King Rd"), "Fence along [address hidden]");
    assert.equal(sanitizeWorkCaption("Retile at 12 Smith St."), "Retile at [address hidden].");
    assert.equal(sanitizeWorkCaption("Fence along 42 Jones Rd."), "Fence along [address hidden].");
    assert.equal(sanitizeWorkCaption("Call 0412 345 678 at 12 Smith Street"), "Call [contact hidden] at [address hidden]");
    assert.equal(captionLooksLikeAddress("Retile at 12 Smith Street"), true);
    assert.equal(captionLooksLikeAddress("Bathroom retile"), false);
    assert.equal(sanitizeWorkCaption("Installed 3 downlights in place"), "Installed 3 downlights in place");
    assert.equal(sanitizeWorkCaption("Built 2 garden beds close to the fence"), "Built 2 garden beds close to the fence");
    const emailCaption = `${"a".repeat(144)} alice@example.com`;
    const addressCaption = `${"b".repeat(140)} 12 Smith Street`;
    assert.equal(sanitizeWorkCaption(emailCaption).includes("alice@"), false);
    assert.equal(sanitizeWorkCaption(addressCaption).includes("Smith"), false);
    assert.equal(sanitizeWorkCaption(emailCaption).length <= 160, true);
    const shrunkPrefix = Array.from({ length: 80 }, () => "0412 345 678").join(" ");
    const longCaption = `${shrunkPrefix} 12 Smith Street and alice@example.com`;
    const sanitizedLong = sanitizeWorkCaption(longCaption);
    assert.equal(sanitizedLong.includes("0412"), false);
    assert.equal(sanitizedLong.includes("Smith"), false);
    assert.equal(sanitizedLong.includes("alice@"), false);
    const started = Date.now();
    sanitizeWorkCaption(`${"1 ".repeat(1800)}end`);
    sanitizeWorkCaption(`${"<".repeat(20000)}script`);
    sanitizeWorkCaption(`${"a@".repeat(8000)}.com`);
    assert.equal(Date.now() - started < 250, true);
    assert.equal(sanitizeWorkCaption(`${"Kitchen retile ".repeat(40)}12 Smith Street`).includes("Smith"), false);
  });

  it("re-encodes uploads so EXIF and GPS markers are stripped", async () => {
    const jpeg = await sharp({
      create: { width: 24, height: 24, channels: 3, background: "#88aa66" },
    })
      .jpeg()
      .withMetadata({
        exif: {
          IFD0: { ImageDescription: "GPSLatitude=-33.8" },
        },
      })
      .toBuffer();
    assert.equal(jpegHasExifMarker(jpeg), true);
    const processed = await processUploadedPhoto(jpeg);
    assert.equal("error" in processed, false);
    if ("error" in processed) return;
    assert.equal(jpegHasExifMarker(processed.bytes), false);
  });

  it("reuses existing photo processing, rate limits uploads, and keeps demo photos private", () => {
    assert.match(uploadApi, /processUploadedPhoto/);
    assert.match(uploadApi, /rateLimit\(`tradie-photo:\$\{user\.id\}`/);
    assert.match(pairApi, /processUploadedPhoto/);
    assert.match(pairApi, /rateLimit\(`tradie-photo:\$\{user\.id\}`/);
    assert.match(pairApi, /sanitizeWorkCaption/);
    assert.match(pairApi, /Demo accounts cannot publish before and after photos/);
    assert.match(queries, /u\.is_demo = false/);
    assert.match(store, /u\.is_demo = false/);
    assert.match(store, /moderation_status = 'approved'/);
    assert.match(store, /sanitizeWorkCaption/);
    assert.match(queries, /sanitizeWorkCaption/);
    assert.match(photoFile, /listing_status !== "active"/);
    assert.match(ownerPhotoFile, /detectPhotoType\(bytes\)/);
    assert.match(ownerPhotoFile, /"content-type": contentType/);
    assert.doesNotMatch(ownerPhotoFile, /"content-type": photo\.content_type/);
    assert.match(migration, /create table if not exists tradie_work_pairs/);
  });

  it("shows approved pairs on public profiles and hides the homepage strip when empty", () => {
    assert.match(profile, /BeforeAfterGallery/);
    assert.match(home, /RecentWorkStrip/);
    assert.match(home, /listRecentApprovedWorkPairs/);
    assert.match(strip, /if \(pairs.length === 0\) return null/);
    assert.match(gallery, /pair.caption/);
    assert.doesNotMatch(gallery, /dangerouslySetInnerHTML/);
    assert.doesNotMatch(strip, /dangerouslySetInnerHTML/);
  });
});
