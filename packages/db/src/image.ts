import { and, arrayContains, eq, or, sql } from "drizzle-orm";

import type { Db } from "./database.ts";
import { links, pages } from "./schema/index.ts";

type PageImageColumn = "avatarImages" | "coverImages";

export async function readPageImages(db: Db, pageId: string) {
  const [images] = await db
    .select({ avatar: pages.avatarImages, cover: pages.coverImages })
    .from(pages)
    .where(eq(pages.id, pageId));
  return images;
}

export async function addPageImage(db: Db, pageId: string, column: PageImageColumn, address: string) {
  await db
    .update(pages)
    .set({ [column]: sql`array_append(${pages[column]}, ${address})` })
    .where(eq(pages.id, pageId));
}

export async function removePageImage(db: Db, pageId: string, column: PageImageColumn, address: string) {
  const removed = await db
    .update(pages)
    .set({ [column]: sql`array_remove(${pages[column]}, ${address})` })
    .where(and(eq(pages.id, pageId), arrayContains(pages[column], [address])))
    .returning({ id: pages.id });
  return removed.length > 0;
}

export async function isImageUsed(db: Db, address: string) {
  const onPage = await db
    .select({ id: pages.id })
    .from(pages)
    .where(
      or(
        arrayContains(pages.avatarImages, [address]),
        arrayContains(pages.coverImages, [address]),
        eq(pages.backgroundImage, address),
        eq(pages.logoImage, address),
        eq(pages.faviconImage, address),
      ),
    )
    .limit(1);
  if (onPage.length > 0) return true;
  const onLink = await db
    .select({ id: links.id })
    .from(links)
    .where(or(eq(links.image, address), arrayContains(links.images, [address])))
    .limit(1);
  return onLink.length > 0;
}
