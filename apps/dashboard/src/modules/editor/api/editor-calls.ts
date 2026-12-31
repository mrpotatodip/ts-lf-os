import {
  EditorLinkSchema,
  OkSchema,
  type OrderLinksBody,
  OwnPageListItemSchema,
  type UpdateLinkBody,
} from "@repo/contracts";
import { z } from "zod";

import { readFailure } from "#/lib/read-failure";

import { choosePage } from "../utils/chosen-page";

const PagesAnswerSchema = z.object({ data: OwnPageListItemSchema.array() });
const LinksAnswerSchema = z.object({ data: EditorLinkSchema.array() });
const AddedAnswerSchema = z.object({ data: EditorLinkSchema });

export const read = async (path: string) => {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Reading ${path} failed with status ${response.status}`);
  return response.json();
};

export async function readPages(pageId: string | undefined) {
  const { data: pages } = PagesAnswerSchema.parse(await read("/api/pages"));
  return { pages, page: choosePage(pages, pageId, localStorage) };
}

export async function readEditor(pageId: string | undefined) {
  const { pages, page } = await readPages(pageId);
  if (!page) return { pages, page: null, links: [] };
  const { data: links } = LinksAnswerSchema.parse(await read(`/api/pages/${page.id}/links`));
  return { pages, page, links };
}

const send = (method: string, path: string, body?: UpdateLinkBody | OrderLinksBody) =>
  fetch(path, {
    method,
    headers: { "content-type": "application/json" },
    body: body ? JSON.stringify(body) : null,
  });

const refusalMessage = async (response: Response) => (await readFailure(response)).message;

// -----
// Each change answers the message of a refusal, or null when it was made. An
// answer outside its contract is a failure (React 3.2).
// -----
export const refusal = async <Data extends z.ZodType>(response: Response, data: Data): Promise<string | null> => {
  if (!response.ok) return refusalMessage(response);
  z.object({ data }).parse(await response.json());
  return null;
};

export async function createLink(pageId: string) {
  const response = await send("POST", `/api/pages/${pageId}/links`, {});
  if (!response.ok) return { addedId: null, failure: await refusalMessage(response) };
  return { addedId: AddedAnswerSchema.parse(await response.json()).data.id, failure: null };
}

const CopiedAnswerSchema = z.object({ data: OwnPageListItemSchema });

export async function copyPage(sourcePageId: string, username: string) {
  const response = await fetch(`/api/pages/${sourcePageId}/copies`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username }),
  });
  if (!response.ok) return { addedId: null, failure: await refusalMessage(response) };
  return { addedId: CopiedAnswerSchema.parse(await response.json()).data.id, failure: null };
}

export const updateLink = async (pageId: string, linkId: string, body: UpdateLinkBody) =>
  refusal(await send("PATCH", `/api/pages/${pageId}/links/${linkId}`, body), EditorLinkSchema);

export const deleteLink = async (pageId: string, linkId: string) =>
  refusal(await send("DELETE", `/api/pages/${pageId}/links/${linkId}`), OkSchema);

export const orderLinks = async (pageId: string, order: string[]) =>
  refusal(await send("PATCH", `/api/pages/${pageId}/links`, { order }), EditorLinkSchema.array());
