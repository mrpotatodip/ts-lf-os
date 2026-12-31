import { describe, expect, it } from "vitest";

import { cropAspect, cropPixels } from "../utils/image-crop";

describe("cropping a picture before it is uploaded", () => {
  it("keeps the picked part of the picture at its own resolution", () => {
    const picked = { x: 10, y: 25, width: 50, height: 50 };

    expect(cropPixels(picked, { width: 2000, height: 1000 })).toStrictEqual({
      x: 200,
      y: 250,
      width: 1000,
      height: 500,
    });
  });

  it("never asks for less than one pixel", () => {
    expect(cropPixels({ x: 0, y: 0, width: 0, height: 0 }, { width: 10, height: 10 })).toStrictEqual({
      x: 0,
      y: 0,
      width: 1,
      height: 1,
    });
  });

  it.each([
    [1, 1],
    [2, 2],
    [3, 3],
    [4, 4],
    [12, 1 / 2.1],
    [22, 1],
    [32, 3 / 2],
    [42, 2],
    [401, 48 / 5],
  ] as const)("shapes a picture for a Link of size %s", (size, aspect) => {
    expect(cropAspect(size)).toBe(aspect);
  });
});
