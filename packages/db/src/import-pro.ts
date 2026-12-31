import { and, eq, ne, or } from "drizzle-orm";

import type { Db } from "./database.ts";
import { type ProVia, user } from "./schema/index.ts";

export async function readAccountNames(db: Db): Promise<Map<string, string>> {
  const rows = await db.select({ id: user.id, name: user.name }).from(user);
  return new Map(rows.map((row) => [row.id, row.name]));
}

export async function importPro(db: Db, accountId: string, isPro: boolean, proVia: ProVia): Promise<boolean> {
  const changed = await db
    .update(user)
    .set({ isPro, proVia, updatedAt: new Date() })
    .where(and(eq(user.id, accountId), or(ne(user.isPro, isPro), ne(user.proVia, proVia))))
    .returning({ id: user.id });
  return changed.length > 0;
}
