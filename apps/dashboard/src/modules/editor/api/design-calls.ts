import { BackgroundImageSchema, MAX_IMAGE_BYTES, PageDesignSchema, UpdateDesignBodySchema } from "@repo/contracts";
import { z } from "zod";

import { read, readPages, refusal } from "./editor-calls";

const DesignAnswerSchema = z.object({ data: PageDesignSchema });

export async function readDesign(pageId: string | undefined) {
  const { pages, page } = await readPages(pageId);
  if (!page) return { pages, page: null, design: null };
  const { data: design } = DesignAnswerSchema.parse(await read(`/api/pages/${page.id}/design`));
  return { pages, page, design };
}

type FormDesign = Record<string, string> | { fonts: Record<string, Record<string, string>> };

export const updateDesign = async (pageId: string, fields: FormDesign) => {
  const body = UpdateDesignBodySchema.safeParse(fields);
  if (!body.success) return body.error.issues[0]?.message ?? "Check what you entered";
  const response = await fetch(`/api/pages/${pageId}/design`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body.data),
  });
  return refusal(response, PageDesignSchema);
};

export const setBackgroundImage = async (pageId: string, file: File) => {
  if (file.size > MAX_IMAGE_BYTES) return "The image must be under 2.1 MB";
  const headers = { "content-type": "application/octet-stream" };
  const response = await fetch(`/api/pages/${pageId}/background`, { method: "PUT", headers, body: file });
  return refusal(response, BackgroundImageSchema);
};

export const removeBackgroundImage = async (pageId: string) => {
  const headers = { "content-type": "application/json" };
  const response = await fetch(`/api/pages/${pageId}/background`, { method: "DELETE", headers });
  return refusal(response, BackgroundImageSchema);
};
