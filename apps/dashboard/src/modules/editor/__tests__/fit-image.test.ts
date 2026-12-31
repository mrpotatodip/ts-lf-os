import { describe, expect, it } from "vitest";

import { encodeWithin } from "../utils/image-crop";

const pictureOf = (fullBytes: number) => (scale: number) =>
  Promise.resolve(new Blob([new Uint8Array(Math.round(fullBytes * scale * scale))]));

describe("fitting a picture under the upload limit", () => {
  it("leaves a picture that is small enough at its own resolution", async () => {
    const blob = await encodeWithin(pictureOf(900), 1000);

    expect(blob.size).toBe(900);
  });

  it.each([1001, 4000, 100_000])("shrinks a picture of %i bytes until it is under the limit", async (bytes) => {
    const blob = await encodeWithin(pictureOf(bytes), 1000);

    expect(blob.size).toBeLessThanOrEqual(1000);
    expect(blob.size).toBeGreaterThan(600);
  });
});
