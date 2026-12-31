import { eq, sql } from "drizzle-orm";

import type { Db } from "./database.ts";
import { pages, type ProVia, user } from "./schema/index.ts";

export async function findAccountsByUsername(db: Db, username: string) {
  return db
    .select({ id: user.id, username: pages.username, isPro: user.isPro, proVia: user.proVia })
    .from(pages)
    .innerJoin(user, eq(pages.accountId, user.id))
    .where(eq(sql`lower(${pages.username})`, sql`lower(${username})`));
}

export type ProChange = { readonly isPro?: boolean | undefined; readonly proVia?: ProVia | undefined };

export async function updatePro(db: Db, accountId: string, change: ProChange) {
  const [row] = await db
    .update(user)
    .set({ ...change, updatedAt: new Date() })
    .where(eq(user.id, accountId))
    .returning({ id: user.id, isPro: user.isPro, proVia: user.proVia });
  return row;
}

export async function readIsAdmin(db: Db, accountId: string): Promise<boolean> {
  const [row] = await db.select({ isAdmin: user.isAdmin }).from(user).where(eq(user.id, accountId));
  return row?.isAdmin ?? false;
}
