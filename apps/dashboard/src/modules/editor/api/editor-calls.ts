import { EditorLinkSchema, OwnPageListItemSchema, type UpdateLinkBody } from "@repo/contracts";
import { z } from "zod";

const PagesAnswerSchema = z.object({ data: OwnPageListItemSchema.array() });
const LinksAnswerSchema = z.object({ data: EditorLinkSchema.array() });
const AddedAnswerSchema = z.object({ data: EditorLinkSchema });
const FailureAnswerSchema = z.object({ error: z.object({ message: z.string() }) });

export const read = async (path: string) => {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Reading ${path} failed with status ${response.status}`);
  return response.json();
};

export async function readPages(pageId: string | undefined) {
  const { data: pages } = PagesAnswerSchema.parse(await read("/api/pages"));
  return { pages, page: pages.find((own) => own.id === pageId) ?? pages[0] };
}

export async function readEditor(pageId: string | undefined) {
  const { pages, page } = await readPages(pageId);
  if (!page) return { pages, page: null, links: [] };
  const { data: links } = LinksAnswerSchema.parse(await read(`/api/pages/${page.id}/links`));
  return { pages, page, links };
}

const send = (method: string, path: string, body?: UpdateLinkBody | { order: string[] }) =>
  fetch(path, {
    method,
    headers: { "content-type": "application/json" },
    body: body ? JSON.stringify(body) : null,
  });

// -----
// Each change answers the message of a refusal, or null when it was made.
// -----
export const refusal = async (response: Response): Promise<string | null> =>
  response.ok ? null : FailureAnswerSchema.parse(await response.json()).error.message;

export async function createLink(pageId: string) {
  const response = await send("POST", `/api/pages/${pageId}/links`, {});
  if (!response.ok) return { addedId: null, failure: await refusal(response) };
  return { addedId: AddedAnswerSchema.parse(await response.json()).data.id, failure: null };
}

const CopiedAnswerSchema = z.object({ data: OwnPageListItemSchema });

export async function copyPage(sourcePageId: string, username: string) {
  const response = await fetch(`/api/pages/${sourcePageId}/copies`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username }),
  });
  if (!response.ok) return { addedId: null, failure: await refusal(response) };
  return { addedId: CopiedAnswerSchema.parse(await response.json()).data.id, failure: null };
}

export const updateLink = async (pageId: string, linkId: string, body: UpdateLinkBody) =>
  refusal(await send("PATCH", `/api/pages/${pageId}/links/${linkId}`, body));

export const deleteLink = async (pageId: string, linkId: string) =>
  refusal(await send("DELETE", `/api/pages/${pageId}/links/${linkId}`));

export const orderLinks = async (pageId: string, order: string[]) =>
  refusal(await send("PATCH", `/api/pages/${pageId}/links`, { order }));
