import { MAX_IMAGE_BYTES } from "@repo/contracts";

import { cropPixels, encodeWithin } from "./image-crop";

type Area = Parameters<typeof cropPixels>[0];

const WHOLE: Area = { x: 0, y: 0, width: 100, height: 100 };
const PREVIEW_WIDTH = 400;

const drawArea = (canvas: HTMLCanvasElement, image: HTMLImageElement, picked: Area, scale: number) => {
  const area = cropPixels(picked, { width: image.naturalWidth, height: image.naturalHeight });
  canvas.width = Math.max(1, Math.round(area.width * scale));
  canvas.height = Math.max(1, Math.round(area.height * scale));
  canvas.getContext("2d")?.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);
};

export const drawPreview = (canvas: HTMLCanvasElement, image: HTMLImageElement, picked: Area) => {
  const width = (picked.width / 100) * image.naturalWidth;
  drawArea(canvas, image, picked, Math.min(1, PREVIEW_WIDTH / width));
};

const encode = (image: HTMLImageElement, picked: Area, type: string, scale: number) =>
  new Promise<Blob>((resolve, reject) => {
    const canvas = document.createElement("canvas");
    drawArea(canvas, image, picked, scale);
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The picture could not be cropped"))), type);
  });

// -----
// With nothing picked, a small enough file is sent as it is.
// -----
export const cropFile = async (image: HTMLImageElement, picked: Area, file: File) => {
  const isPicked = picked.width > 0;
  if (!isPicked && file.size <= MAX_IMAGE_BYTES) return file;
  const area = isPicked ? picked : WHOLE;
  const blob = await encodeWithin((scale) => encode(image, area, file.type, scale), MAX_IMAGE_BYTES);
  return new File([blob], file.name, { type: blob.type });
};
