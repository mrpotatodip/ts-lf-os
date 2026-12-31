import type { Fetch } from "../export-firestore.ts";
import type { ImageTarget } from "./storage.ts";

const KEY = /<Key>([^<]*)<\/Key>/g;
const NEXT = /<NextContinuationToken>([^<]*)<\/NextContinuationToken>/;

// -----
// `fetch` signs each request for R2's S3 API, and `bucketUrl` is
// `https://<account-id>.r2.cloudflarestorage.com/<bucket>`.
// -----
export function r2Bucket(fetch: Fetch, bucketUrl: string): ImageTarget {
  const keys = async () => {
    const found: string[] = [];
    let token: string | undefined;
    do {
      const next = token ? `&continuation-token=${encodeURIComponent(token)}` : "";
      const response = await fetch(`${bucketUrl}?list-type=2${next}`, {});
      if (!response.ok) throw new Error(`Could not list the R2 bucket: ${response.status}`);
      const listing = await response.text();
      for (const [, key = ""] of listing.matchAll(KEY)) found.push(key);
      token = NEXT.exec(listing)?.[1];
    } while (token);
    return found;
  };

  const put = async (key: string, bytes: Uint8Array, contentType: string) => {
    const response = await fetch(`${bucketUrl}/${key}`, {
      method: "PUT",
      headers: { "content-type": contentType },
      body: new Uint8Array(bytes),
    });
    if (!response.ok) throw new Error(`Could not store a file: ${response.status}`);
  };

  return { keys, put };
}
