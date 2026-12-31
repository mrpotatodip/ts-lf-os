import { and, asc, eq, getTableColumns, sql } from "drizzle-orm";

import type { Db } from "./database.ts";
import { links } from "./schema/index.ts";

export type LinkChange = Partial<Omit<typeof links.$inferInsert, "id" | "pageId" | "position">>;

const { pageId: _pageId, position: _position, ...editorColumns } = getTableColumns(links);

export async function readEditorLinks(db: Db, pageId: string) {
  return db.select(editorColumns).from(links).where(eq(links.pageId, pageId)).orderBy(asc(links.position));
}

export async function updateLink(db: Db, { pageId, linkId }: { pageId: string; linkId: string }, change: LinkChange) {
  const its = and(eq(links.pageId, pageId), eq(links.id, linkId));
  const [changed] = await db.update(links).set(change).where(its).returning(editorColumns);
  return changed;
}

export async function insertTopLink(db: Db, pageId: string, fields: LinkChange & { size: number }) {
  const position = sql<number>`(select coalesce(min(${links.position}), 1) - 1 from ${links} where ${links.pageId} = ${pageId})`;
  const [added] = await db
    .insert(links)
    .values({ ...fields, pageId, position })
    .returning(editorColumns);
  return added;
}
