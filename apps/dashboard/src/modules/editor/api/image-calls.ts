import { type BrandSlot, MAX_IMAGE_BYTES, PageImagesSchema, type PageImageSlot } from "@repo/contracts";
import { z } from "zod";

import { read, readPages, refusal } from "./editor-calls";

const ImagesAnswerSchema = z.object({ data: PageImagesSchema });

const TOO_LARGE = "The image must be under 2.1 MB";

export async function readPageImages(pageId: string | undefined) {
  const { pages, page } = await readPages(pageId);
  if (!page) return { pages, page: null, images: { avatar: [], cover: [] } };
  const { data: images } = ImagesAnswerSchema.parse(await read(`/api/pages/${page.id}/images`));
  return { pages, page, images };
}

const sendFile = async (method: "POST" | "PUT", path: string, file: File) => {
  if (file.size > MAX_IMAGE_BYTES) return TOO_LARGE;
  const headers = { "content-type": "application/octet-stream" };
  return refusal(await fetch(path, { method, headers, body: file }));
};

// -----
// One request for each file, in the order picked, so the images keep that order.
// The first refusal stops the rest.
// -----
const addFiles = async (path: string, files: File[]) => {
  for (const file of files) {
    const refused = await sendFile("POST", path, file);
    if (refused) return `${file.name}: ${refused}`;
  }
  return null;
};

const removeAt = async (path: string, address?: string) => {
  const body = address ? JSON.stringify({ address }) : null;
  return refusal(await fetch(path, { method: "DELETE", headers: { "content-type": "application/json" }, body }));
};

const linkPath = (pageId: string, linkId: string) => `/api/pages/${pageId}/links/${linkId}`;

export const setLinkImage = (pageId: string, linkId: string, file: File) =>
  sendFile("PUT", `${linkPath(pageId, linkId)}/image`, file);

export const resetLinkImage = (pageId: string, linkId: string) => removeAt(`${linkPath(pageId, linkId)}/image`);

export const addLinkImages = (pageId: string, linkId: string, files: File[]) =>
  addFiles(`${linkPath(pageId, linkId)}/images`, files);

export const orderLinkImages = async (pageId: string, linkId: string, order: string[]) =>
  refusal(
    await fetch(`${linkPath(pageId, linkId)}/images`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ order }),
    }),
  );

export const removeLinkImage = (pageId: string, linkId: string, address: string) =>
  removeAt(`${linkPath(pageId, linkId)}/images`, address);

export const setBrandImage = (pageId: string, slot: BrandSlot, file: File) =>
  sendFile("PUT", `/api/pages/${pageId}/brand/${slot}`, file);

export const removeBrandImage = (pageId: string, slot: BrandSlot) => removeAt(`/api/pages/${pageId}/brand/${slot}`);

export const addPageImages = (pageId: string, slot: PageImageSlot, files: File[]) =>
  addFiles(`/api/pages/${pageId}/images/${slot}`, files);

export const removePageImage = (pageId: string, slot: PageImageSlot, address: string) =>
  removeAt(`/api/pages/${pageId}/images/${slot}`, address);
