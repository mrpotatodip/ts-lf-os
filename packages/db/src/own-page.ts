import { asc, desc, eq } from "drizzle-orm";

import type { Db } from "./database.ts";
import { pages, user } from "./schema/index.ts";

export async function readAccountName(db: Db, accountId: string): Promise<string> {
  const [row] = await db.select({ name: user.name }).from(user).where(eq(user.id, accountId));
  return row?.name ?? "";
}

export async function listOwnPages(db: Db, accountId: string) {
  return db
    .select({ id: pages.id, username: pages.username })
    .from(pages)
    .where(eq(pages.accountId, accountId))
    .orderBy(desc(pages.isPrimary), asc(pages.createdAt));
}
