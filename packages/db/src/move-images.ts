import { asc, eq } from "drizzle-orm";

import type { Db } from "./database.ts";
import { links, pages } from "./schema/index.ts";

export type PageImageValues = Pick<
  typeof pages.$inferSelect,
  "avatarImages" | "coverImages" | "backgroundImage" | "logoImage" | "faviconImage"
>;

export type LinkImageValues = Pick<typeof links.$inferSelect, "image" | "images">;

export async function readAllPageImages(db: Db) {
  return db
    .select({
      pageId: pages.id,
      username: pages.username,
      avatarImages: pages.avatarImages,
      coverImages: pages.coverImages,
      backgroundImage: pages.backgroundImage,
      logoImage: pages.logoImage,
      faviconImage: pages.faviconImage,
    })
    .from(pages)
    .orderBy(asc(pages.username));
}

export async function readAllLinkImages(db: Db) {
  return db
    .select({
      linkId: links.id,
      pageId: links.pageId,
      username: pages.username,
      position: links.position,
      image: links.image,
      images: links.images,
      url: links.url,
    })
    .from(links)
    .innerJoin(pages, eq(links.pageId, pages.id))
    .orderBy(asc(pages.username), asc(links.position));
}

export async function writePageImages(db: Db, pageId: string, values: PageImageValues) {
  await db.update(pages).set(values).where(eq(pages.id, pageId));
}

export async function writeLinkImages(db: Db, linkId: string, values: LinkImageValues) {
  await db.update(links).set(values).where(eq(links.id, linkId));
}
