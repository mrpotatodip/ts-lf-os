import { asc, desc, eq } from "drizzle-orm";

import type { Db } from "./database.ts";
import { pages } from "./schema/index.ts";

export async function listOwnPages(db: Db, accountId: string) {
  return db
    .select({ id: pages.id, username: pages.username })
    .from(pages)
    .where(eq(pages.accountId, accountId))
    .orderBy(desc(pages.isPrimary), asc(pages.createdAt));
}
