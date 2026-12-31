import { and, eq, isNull } from "drizzle-orm";

import type { Db } from "./database.ts";
import { inviteCodes } from "./schema/index.ts";

export type ImportedInviteCode = {
  readonly code: string;
  readonly hostAccountId: string;
  readonly createdAt: Date;
  readonly spent: { readonly accountId: string; readonly at: Date } | undefined;
};

export type InviteCodeOutcome = "created" | "updated" | "unchanged";

// -----
// A spent code is never touched: a code spent in this app stays spent, even
// when a later export still shows it unused.
// -----
export async function importInviteCode(db: Db, imported: ImportedInviteCode): Promise<InviteCodeOutcome> {
  const { spent, ...row } = imported;
  const spending = { spentByAccountId: spent?.accountId ?? null, spentAt: spent?.at ?? null };
  const made = await db
    .insert(inviteCodes)
    .values({ ...row, ...spending })
    .onConflictDoNothing()
    .returning({ code: inviteCodes.code });
  if (made.length > 0) return "created";
  if (!spent) return "unchanged";
  const changed = await db
    .update(inviteCodes)
    .set(spending)
    .where(and(eq(inviteCodes.code, row.code), isNull(inviteCodes.spentAt)))
    .returning({ code: inviteCodes.code });
  return changed.length > 0 ? "updated" : "unchanged";
}

export async function removeUnspentInviteCode(db: Db, code: string): Promise<boolean> {
  const removed = await db
    .delete(inviteCodes)
    .where(and(eq(inviteCodes.code, code), isNull(inviteCodes.spentAt)))
    .returning({ code: inviteCodes.code });
  return removed.length > 0;
}
