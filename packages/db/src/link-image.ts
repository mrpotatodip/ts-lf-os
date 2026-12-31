import { and, arrayContains, sql } from "drizzle-orm";

import type { Db } from "./database.ts";
import { editorColumns, type LinkKey, linkMatching } from "./editor-link.ts";
import { links } from "./schema/index.ts";

export async function replaceLinkImage(db: Db, key: LinkKey, address: string) {
  return db.transaction(async (tx) => {
    const [before] = await tx.select({ image: links.image }).from(links).where(linkMatching(key)).for("update");
    if (!before) return undefined;
    const [link] = await tx.update(links).set({ image: address }).where(linkMatching(key)).returning(editorColumns);
    return link && { link, previous: before.image };
  });
}

export async function addLinkImage(db: Db, key: LinkKey, address: string) {
  const [link] = await db
    .update(links)
    .set({ images: sql`array_append(${links.images}, ${address})` })
    .where(linkMatching(key))
    .returning(editorColumns);
  return link;
}

// -----
// One statement: the order is taken only while the Link still shows exactly
// these images. Answers nothing for no such Link, and no `link` for a stale
// order.
// -----
export async function reorderLinkImages(db: Db, key: LinkKey, order: string[]) {
  const named = sql`array[${sql.join(
    order.map((address) => sql`${address}`),
    sql`, `,
  )}]::text[]`;
  const sameImages = sql`array(select unnest(${links.images}) order by 1) = array(select unnest(${named}) order by 1)`;
  const [link] = await db
    .update(links)
    .set({ images: named })
    .where(and(linkMatching(key), sameImages))
    .returning(editorColumns);
  if (link) return { link };
  const [found] = await db.select({ id: links.id }).from(links).where(linkMatching(key));
  return found && { link: undefined };
}

export async function removeLinkImage(db: Db, key: LinkKey, address: string) {
  const [link] = await db
    .update(links)
    .set({ images: sql`array_remove(${links.images}, ${address})` })
    .where(and(linkMatching(key), arrayContains(links.images, [address])))
    .returning(editorColumns);
  return link;
}
