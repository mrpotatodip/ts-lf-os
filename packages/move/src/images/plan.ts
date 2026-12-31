import { folderOf, stemOf } from "./keys.ts";
import type { Reference, Rows } from "./references.ts";
import type { SourceObject } from "./storage.ts";

const MAY_BE_IMAGE = new Set(["image/jpeg", "image/png", "image/gif", "image/webp", "application/octet-stream", ""]);

export type Planned = { readonly object: SourceObject; readonly pageId: string };

export type FileNote = { readonly file: string; readonly reason: string };

export type Plan = {
  readonly keys: Map<string, string>;
  readonly planned: Planned[];
  readonly skipped: FileNote[];
};

// -----
// A file is named after the Page whose folder holds it. Extra Pages show files
// of other folders, and a renamed Page no longer matches its own folder: such
// a file goes to the first Page that shows it.
// -----
export function pageFinder(rows: Rows, shown: (Reference & { readonly path: string })[]) {
  const byFolder = new Map(rows.pages.map((page) => [page.username, page.pageId]));
  const byPath = new Map<string, string>();
  for (const { path, pageId } of shown) if (!byPath.has(path)) byPath.set(path, pageId);
  return (path: string) => byFolder.get(folderOf(path)) ?? byPath.get(path);
}

export function planCopy(
  objects: Map<string, SourceObject>,
  stored: Map<string, string>,
  pageOf: ReturnType<typeof pageFinder>,
): Plan {
  const plan: Plan = { keys: new Map(), planned: [], skipped: [] };
  for (const object of objects.values()) {
    const { path, contentType, fingerprint } = object;
    const key = stored.get(stemOf(path, fingerprint));
    const pageId = pageOf(path);
    if (key) plan.keys.set(path, key);
    else if (!MAY_BE_IMAGE.has(contentType)) plan.skipped.push({ file: path, reason: "Not an image" });
    else if (!pageId) plan.skipped.push({ file: path, reason: "No Page" });
    else plan.planned.push({ object, pageId });
  }
  return plan;
}
