import {
  type BrandSlot,
  EditorLinkSchema,
  ImageAddressSchema,
  MAX_IMAGE_BYTES,
  type OrderImagesBody,
  PageImagesSchema,
  type PageImageSlot,
  type RemoveImageBody,
} from "@repo/contracts";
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

const sendFile = async <Data extends z.ZodType>(method: "POST" | "PUT", path: string, file: File, data: Data) => {
  if (file.size > MAX_IMAGE_BYTES) return TOO_LARGE;
  const headers = { "content-type": "application/octet-stream" };
  return refusal(await fetch(path, { method, headers, body: file }), data);
};

const sendJson = async <Data extends z.ZodType>(
  method: "PATCH" | "DELETE",
  path: string,
  data: Data,
  body?: string,
) => {
  const headers = { "content-type": "application/json" };
  return refusal(await fetch(path, { method, headers, body: body ?? null }), data);
};

const removal = (address: string) => JSON.stringify({ address } satisfies RemoveImageBody);

const linkPath = (pageId: string, linkId: string) => `/api/pages/${pageId}/links/${linkId}`;

export const setLinkImage = (pageId: string, linkId: string, file: File) =>
  sendFile("PUT", `${linkPath(pageId, linkId)}/image`, file, EditorLinkSchema);

export const resetLinkImage = (pageId: string, linkId: string) =>
  sendJson("DELETE", `${linkPath(pageId, linkId)}/image`, EditorLinkSchema);

export const addLinkImage = (pageId: string, linkId: string, file: File) =>
  sendFile("POST", `${linkPath(pageId, linkId)}/images`, file, EditorLinkSchema);

export const orderLinkImages = (pageId: string, linkId: string, order: string[]) => {
  const body = JSON.stringify({ order } satisfies OrderImagesBody);
  return sendJson("PATCH", `${linkPath(pageId, linkId)}/images`, EditorLinkSchema, body);
};

export const removeLinkImage = (pageId: string, linkId: string, address: string) =>
  sendJson("DELETE", `${linkPath(pageId, linkId)}/images`, EditorLinkSchema, removal(address));

export const setBrandImage = (pageId: string, slot: BrandSlot, file: File) =>
  sendFile("PUT", `/api/pages/${pageId}/brand/${slot}`, file, ImageAddressSchema);

export const removeBrandImage = (pageId: string, slot: BrandSlot) =>
  sendJson("DELETE", `/api/pages/${pageId}/brand/${slot}`, ImageAddressSchema);

export const addPageImage = (pageId: string, slot: PageImageSlot, file: File) =>
  sendFile("POST", `/api/pages/${pageId}/images/${slot}`, file, PageImagesSchema);

export const removePageImage = (pageId: string, slot: PageImageSlot, address: string) =>
  sendJson("DELETE", `/api/pages/${pageId}/images/${slot}`, PageImagesSchema, removal(address));
