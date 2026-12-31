import { asc, eq, sql } from "drizzle-orm";

import type { Db } from "./database.ts";
import { editorColumns, type LinkKey, linkMatching } from "./editor-link.ts";
import { links } from "./schema/index.ts";

export type LinkChange = Partial<Omit<typeof links.$inferInsert, "id" | "pageId" | "position">>;

export async function readEditorLinks(db: Db, pageId: string) {
  return db.select(editorColumns).from(links).where(eq(links.pageId, pageId)).orderBy(asc(links.position));
}

export async function updateLink(db: Db, key: LinkKey, change: LinkChange) {
  const [changed] = await db.update(links).set(change).where(linkMatching(key)).returning(editorColumns);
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
