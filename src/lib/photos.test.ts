import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { detectPhotoType, publicWebsiteHref } from "./photos.ts";

describe("job photos", () => {
  it("accepts jpeg, png, and webp magic bytes", () => {
    assert.equal(detectPhotoType(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0])), "image/jpeg");
    assert.equal(
      detectPhotoType(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00])),
      "image/png",
    );
    assert.equal(
      detectPhotoType(Uint8Array.from([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50])),
      "image/webp",
    );
    assert.equal(detectPhotoType(Uint8Array.from([0x00, 0x01, 0x02])), null);
  });

  it("shows a registered website and hides N/A", () => {
    assert.equal(publicWebsiteHref("https://example.com"), "https://example.com");
    assert.equal(publicWebsiteHref("N/A"), null);
    assert.equal(publicWebsiteHref(""), null);
  });
});
