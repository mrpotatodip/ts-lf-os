import { eq } from "drizzle-orm";

import type { Db } from "./database.ts";
import { account, pages, user } from "./schema/index.ts";
import { insertFirstPage } from "./sign-up.ts";

export const TEST_ACCOUNT = { id: "local-test-account", username: "localadmin", email: "local-admin@example.com" };

// -----
// A made-up Account for local development, verified, Pro and Admin. Running
// it again restores those three and keeps the Page as it was edited.
// -----
export async function seedTestAccount(db: Db, passwordHash: string): Promise<void> {
  const { id, username, email } = TEST_ACCOUNT;
  const granted = { emailVerified: true, isPro: true, isAdmin: true };
  await db.transaction(async (tx) => {
    await tx
      .insert(user)
      .values({ id, name: username, email, ...granted })
      .onConflictDoUpdate({ target: user.id, set: granted });
    await tx
      .insert(account)
      .values({ id, userId: id, accountId: id, providerId: "credential", password: passwordHash })
      .onConflictDoUpdate({ target: account.id, set: { password: passwordHash } });
    const [page] = await tx.select({ id: pages.id }).from(pages).where(eq(pages.accountId, id));
    if (!page) await insertFirstPage(tx, id, username);
  });
}
