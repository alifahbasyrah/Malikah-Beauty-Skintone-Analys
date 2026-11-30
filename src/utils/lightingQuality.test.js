import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { assessLighting } from "./lightingQuality.js";

const imageWithLuminance = (value, width = 8, height = 8) => {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let index = 0; index < data.length; index += 4) {
    data[index] = value;
    data[index + 1] = value;
    data[index + 2] = value;
    data[index + 3] = 255;
  }
  return { data, width, height };
};

describe("assessLighting", () => {
  it("accepts evenly lit face samples in the usable range", () => {
    assert.equal(assessLighting(imageWithLuminance(120)).valid, true);
  });

  it("rejects underexposed face samples", () => {
    assert.equal(assessLighting(imageWithLuminance(30)).issue, "too-dark");
  });

  it("rejects overexposed face samples", () => {
    assert.equal(assessLighting(imageWithLuminance(240)).issue, "too-bright");
  });

  it("rejects uneven illumination across the face", () => {
    const imageData = imageWithLuminance(100);
    for (let y = 0; y < imageData.height; y += 1) {
      for (let x = imageData.width / 2; x < imageData.width; x += 1) {
        const index = (y * imageData.width + x) * 4;
        imageData.data[index] = 180;
        imageData.data[index + 1] = 180;
        imageData.data[index + 2] = 180;
      }
    }
    assert.equal(assessLighting(imageData).issue, "uneven");
  });
});
