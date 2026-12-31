import { and, eq } from "drizzle-orm";

import type { Db } from "./database.ts";
import { pages } from "./schema/index.ts";

export async function ownsPage(db: Db, accountId: string, pageId: string) {
  const rows = await db
    .select({ id: pages.id })
    .from(pages)
    .where(and(eq(pages.id, pageId), eq(pages.accountId, accountId)))
    .limit(1);
  return rows.length > 0;
}
