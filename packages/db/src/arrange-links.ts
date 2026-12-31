import { and, eq, sql } from "drizzle-orm";

import type { Db } from "./database.ts";
import { links } from "./schema/index.ts";

export async function deleteLink(db: Db, pageId: string, linkId: string) {
  const its = and(eq(links.pageId, pageId), eq(links.id, linkId));
  const [removed] = await db.delete(links).where(its).returning({ image: links.image, images: links.images });
  return removed;
}

export async function orderLinks(db: Db, pageId: string, order: string[]) {
  const ids = sql.join(
    order.map((id) => sql`${id}::uuid`),
    sql`, `,
  );
  await db
    .update(links)
    .set({ position: sql`array_position(array[${ids}], ${links.id})` })
    .where(eq(links.pageId, pageId));
}
