import { and, eq, isNull } from "drizzle-orm";

import type { Db } from "./database.ts";
import { inviteCodes } from "./schema/index.ts";

const FOREIGN_KEY_VIOLATION = "23503";

export async function createInviteCode(db: Db, code: string, hostAccountId: string): Promise<"created" | "no-host"> {
  try {
    await db.insert(inviteCodes).values({ code, hostAccountId });
    return "created";
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    if (cause instanceof Error && "code" in cause && cause.code === FOREIGN_KEY_VIOLATION) return "no-host";
    throw error;
  }
}

// -----
// One statement, so two sign-ups with the same code cannot both spend it.
// The spender's Account must exist: call this in the transaction that makes it.
// -----
export async function spendInviteCode(db: Db, code: string, accountId: string): Promise<boolean> {
  const spent = await db
    .update(inviteCodes)
    .set({ spentAt: new Date(), spentByAccountId: accountId })
    .where(and(eq(inviteCodes.code, code), isNull(inviteCodes.spentAt)))
    .returning({ code: inviteCodes.code });
  return spent.length === 1;
}
