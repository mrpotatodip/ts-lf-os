import { type OnDb, writeLinkImages, writePageImages } from "@repo/db";

import type { Rows } from "./references.ts";

export type Rewrite = (address: string) => string;

export async function rewriteRows(onDb: OnDb, { pages, links }: Rows, rewrite: Rewrite): Promise<number> {
  let rewritten = 0;
  const one = (address: string) => {
    const next = rewrite(address);
    if (next !== address) rewritten += 1;
    return next;
  };
  await onDb(async (db) => {
    for (const page of pages) {
      const before = rewritten;
      const values = {
        avatarImages: page.avatarImages.map(one),
        coverImages: page.coverImages.map(one),
        backgroundImage: one(page.backgroundImage),
        logoImage: one(page.logoImage),
        faviconImage: one(page.faviconImage),
      };
      if (rewritten > before) await writePageImages(db, page.pageId, values);
    }
    for (const link of links) {
      const before = rewritten;
      const values = { image: one(link.image), images: link.images.map(one) };
      if (rewritten > before) await writeLinkImages(db, link.linkId, values);
    }
  });
  return rewritten;
}
