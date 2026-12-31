import { and, arrayContains, eq, getTableColumns, sql } from "drizzle-orm";

import type { Db } from "./database.ts";
import { links } from "./schema/index.ts";

const { pageId: _pageId, position: _position, ...editorColumns } = getTableColumns(links);

type LinkKey = { pageId: string; linkId: string };

const its = ({ pageId, linkId }: LinkKey) => and(eq(links.pageId, pageId), eq(links.id, linkId));

export async function replaceLinkImage(db: Db, key: LinkKey, address: string) {
  return db.transaction(async (tx) => {
    const [before] = await tx.select({ image: links.image }).from(links).where(its(key)).for("update");
    if (!before) return undefined;
    const [link] = await tx.update(links).set({ image: address }).where(its(key)).returning(editorColumns);
    return link && { link, previous: before.image };
  });
}

export async function addLinkImage(db: Db, key: LinkKey, address: string) {
  const [link] = await db
    .update(links)
    .set({ images: sql`array_append(${links.images}, ${address})` })
    .where(its(key))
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
    .where(and(its(key), sameImages))
    .returning(editorColumns);
  if (link) return { link };
  const [found] = await db.select({ id: links.id }).from(links).where(its(key));
  return found && { link: undefined };
}

export async function removeLinkImage(db: Db, key: LinkKey, address: string) {
  const [link] = await db
    .update(links)
    .set({ images: sql`array_remove(${links.images}, ${address})` })
    .where(and(its(key), arrayContains(links.images, [address])))
    .returning(editorColumns);
  return link;
}
