import { isDeepStrictEqual } from "node:util";

import { and, asc, eq, ne, sql } from "drizzle-orm";

import type { Db } from "./database.ts";
import { links, pages } from "./schema/index.ts";

export type ImportedLink = Required<Omit<typeof links.$inferInsert, "id" | "pageId" | "position">>;

export type ImportedPage = Required<Omit<typeof pages.$inferInsert, "id" | "createdAt">> & {
  readonly links: readonly ImportedLink[];
};

export type PageOutcome = "created" | "updated" | "unchanged" | "username-taken";

type PageRow = Omit<ImportedPage, "links">;

export async function importPage(db: Db, imported: ImportedPage): Promise<PageOutcome> {
  const { links: linkList, ...row } = imported;
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(pages)
      .where(eq(sql`lower(${pages.username})`, sql`lower(${row.username})`));
    if (existing && existing.accountId !== row.accountId) return "username-taken";
    if (row.isPrimary) await unmarkPrimary(tx, row.accountId, row.username);
    if (!existing) {
      await insertLinks(tx, await insertPage(tx, row), linkList);
      return "created";
    }

    const { id, createdAt: _createdAt, ...stored } = existing;
    const samePage = isDeepStrictEqual(stored, row);
    if (!samePage) await tx.update(pages).set(row).where(eq(pages.id, id));
    const sameLinks = await holdsLinks(tx, id, linkList);
    if (!sameLinks) {
      await tx.delete(links).where(eq(links.pageId, id));
      await insertLinks(tx, id, linkList);
    }
    return samePage && sameLinks ? "unchanged" : "updated";
  });
}

async function unmarkPrimary(db: Db, accountId: string, keptUsername: string): Promise<void> {
  const others = ne(sql`lower(${pages.username})`, sql`lower(${keptUsername})`);
  await db
    .update(pages)
    .set({ isPrimary: false })
    .where(and(eq(pages.accountId, accountId), eq(pages.isPrimary, true), others));
}

async function insertPage(db: Db, row: PageRow): Promise<string> {
  const [page] = await db.insert(pages).values(row).returning({ id: pages.id });
  if (!page) throw new Error("The Page was not inserted");
  return page.id;
}

async function insertLinks(db: Db, pageId: string, linkList: readonly ImportedLink[]): Promise<void> {
  if (linkList.length === 0) return;
  await db.insert(links).values(linkList.map((link, position) => ({ ...link, pageId, position })));
}

async function holdsLinks(db: Db, pageId: string, linkList: readonly ImportedLink[]): Promise<boolean> {
  const rows = await db.select().from(links).where(eq(links.pageId, pageId)).orderBy(asc(links.position));
  const stored = rows.map(({ id: _id, pageId: _pageId, position: _position, ...link }) => link);
  return isDeepStrictEqual(stored, linkList);
}
