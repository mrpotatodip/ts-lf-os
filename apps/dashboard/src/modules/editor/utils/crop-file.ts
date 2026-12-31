import { cropPixels } from "./image-crop";

type Area = Parameters<typeof cropPixels>[0];

export const cropFile = async (image: HTMLImageElement, picked: Area, file: File) => {
  const area = cropPixels(picked, { width: image.naturalWidth, height: image.naturalHeight });
  const canvas = document.createElement("canvas");
  canvas.width = area.width;
  canvas.height = area.height;
  canvas.getContext("2d")?.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, area.width, area.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, file.type));
  if (!blob) throw new Error("The picture could not be cropped");
  return new File([blob], file.name, { type: blob.type });
};
