import { describe, expect, it } from "vitest";

import { pickImage } from "../utils/pick-image";

describe("pickImage", () => {
  it.each([
    [0, "a.png"],
    [0.34, "b.png"],
    [0.99, "c.png"],
  ])("picks by a roll of %d", (roll, image) => {
    expect(pickImage(["a.png", "b.png", "c.png"], roll)).toBe(image);
  });
});
