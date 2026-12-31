import type { LinkSize } from "@repo/contracts";

type Size = { width: number; height: number };

type Area = Size & { x: number; y: number };

// -----
// The shape of each Link size's box, as the current app crops it.
// -----
const LINK_ASPECTS = {
  1: 1,
  2: 2,
  3: 3,
  4: 4,
  12: 1 / 2.1,
  22: 1,
  32: 3 / 2,
  42: 2,
  401: 48 / 5,
} satisfies Record<LinkSize, number>;

export const cropAspect = (size: LinkSize) => LINK_ASPECTS[size];

// -----
// The current app takes a picture of any size, so one over the upload limit is
// scaled down until it fits. A file's size follows its area, hence the root.
// -----
export async function encodeWithin(encode: (scale: number) => Promise<Blob>, limit: number, scale = 1): Promise<Blob> {
  const blob = await encode(scale);
  if (blob.size <= limit) return blob;
  return encodeWithin(encode, limit, scale * Math.sqrt(limit / blob.size) * 0.95);
}

// -----
// A crop is picked in percent of the shown picture, so it applies to the file
// at its own resolution.
// -----
export const cropPixels = (picked: Area, natural: Size): Area => ({
  x: Math.round((picked.x / 100) * natural.width),
  y: Math.round((picked.y / 100) * natural.height),
  width: Math.max(1, Math.round((picked.width / 100) * natural.width)),
  height: Math.max(1, Math.round((picked.height / 100) * natural.height)),
});
