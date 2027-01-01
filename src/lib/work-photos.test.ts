import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { captionLooksLikeAddress, publicWorkCaption } from "./work-photos.ts";

describe("Before and after work photos", () => {
  it("keeps ordinary captions", () => {
    assert.equal(publicWorkCaption("Kitchen repaint after water damage"), "Kitchen repaint after water damage");
  });

  it("strips captions that look like a street address", () => {
    assert.equal(captionLooksLikeAddress("12 Smith Street"), true);
    assert.equal(publicWorkCaption("12 Smith Street"), "");
  });
});
