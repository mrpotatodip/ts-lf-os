import { and, eq, sql } from "drizzle-orm";

import type { Db } from "./database.ts";
import { linkMatching } from "./editor-link.ts";
import { links } from "./schema/index.ts";

export async function deleteLink(db: Db, pageId: string, linkId: string) {
  const [removed] = await db
    .delete(links)
    .where(linkMatching({ pageId, linkId }))
    .returning({ image: links.image, images: links.images });
  return removed;
}

// -----
// One statement: the order is taken only while it names every Link of the Page
// and no other. The caller refuses an order that names a Link twice.
// -----
export async function orderLinks(db: Db, pageId: string, order: string[]): Promise<boolean> {
  const onPage = eq(links.pageId, pageId);
  if (order.length === 0) {
    const [link] = await db.select({ id: links.id }).from(links).where(onPage).limit(1);
    return !link;
  }
  const ids = sql`array[${sql.join(
    order.map((id) => sql`${id}::uuid`),
    sql`, `,
  )}]`;
  const onPageCount = sql`(select count(*) from ${links} where ${links.pageId} = ${pageId})`;
  const namedCount = sql`(select count(*) from ${links} where ${links.pageId} = ${pageId} and ${links.id} = any(${ids}))`;
  const ordered = await db
    .update(links)
    .set({ position: sql`array_position(${ids}, ${links.id})` })
    .where(and(onPage, sql`${onPageCount} = ${order.length}`, sql`${namedCount} = ${order.length}`))
    .returning({ id: links.id });
  return ordered.length > 0;
}
