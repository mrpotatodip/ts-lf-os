import { z } from "zod";

import type { Fetch } from "../export-firestore.ts";
import type { ImageSource, SourceObject } from "./storage.ts";

const ListSchema = z.object({
  items: z
    .object({
      name: z.string(),
      size: z.coerce.number(),
      contentType: z.string().default(""),
      md5Hash: z.string().optional(),
      crc32c: z.string().default(""),
    })
    .array()
    .default([]),
  nextPageToken: z.string().optional(),
});

export function gcsBucket(fetch: Fetch, bucket: string, accessToken: () => Promise<string>): ImageSource {
  const objectsUrl = `https://storage.googleapis.com/storage/v1/b/${encodeURIComponent(bucket)}/o`;
  const ask = async (url: string) => fetch(url, { headers: { authorization: `Bearer ${await accessToken()}` } });

  const list = async () => {
    const files: SourceObject[] = [];
    let pageToken: string | undefined;
    do {
      const url = new URL(objectsUrl);
      url.searchParams.set("fields", "items(name,size,contentType,md5Hash,crc32c),nextPageToken");
      if (pageToken) url.searchParams.set("pageToken", pageToken);
      const response = await ask(url.href);
      if (!response.ok) throw new Error(`Could not list the files: ${response.status}`);
      const page = ListSchema.parse(await response.json());
      for (const { name, size, contentType, md5Hash, crc32c } of page.items) {
        files.push({ path: name, bytes: size, contentType, fingerprint: md5Hash ?? `${crc32c}:${size}` });
      }
      pageToken = page.nextPageToken;
    } while (pageToken);
    return files;
  };

  const read = async (path: string) => {
    const response = await ask(`${objectsUrl}/${encodeURIComponent(path)}?alt=media`);
    if (!response.ok) throw new Error(`Could not read a file: ${response.status}`);
    return new Uint8Array(await response.arrayBuffer());
  };

  return { bucket, list, read };
}
