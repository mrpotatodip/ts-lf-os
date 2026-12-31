import { isDeepStrictEqual } from "node:util";

import { and, eq, ne } from "drizzle-orm";

import type { Db } from "./database.ts";
import { readImportedPasswordHash } from "./password-hash.ts";
import { account, user } from "./schema/index.ts";

export type ImportedAccount = {
  readonly id: string;
  readonly email: string;
  readonly emailVerified: boolean;
  readonly name: string;
  readonly isAdmin: boolean;
  readonly createdAt: Date;
  readonly passwordHash: string | undefined;
};

export type ImportOutcome = "created" | "updated" | "unchanged" | "email-taken";

export async function importAccount(db: Db, imported: ImportedAccount): Promise<ImportOutcome> {
  return db.transaction(async (tx) => {
    const [other] = await tx
      .select({ id: user.id })
      .from(user)
      .where(and(eq(user.email, imported.email), ne(user.id, imported.id)));
    if (other) return "email-taken";

    const [existing] = await tx.select().from(user).where(eq(user.id, imported.id));
    if (!existing) {
      const { passwordHash, ...row } = imported;
      await tx.insert(user).values({ ...row, updatedAt: row.createdAt });
      if (passwordHash) await insertPassword(tx, imported, passwordHash);
      return "created";
    }

    let outcome: ImportOutcome = "unchanged";
    const emailVerified = existing.emailVerified || imported.emailVerified;
    const { email, name, isAdmin } = imported;
    const next = { email, emailVerified, name, isAdmin };
    const stored = {
      email: existing.email,
      emailVerified: existing.emailVerified,
      name: existing.name,
      isAdmin: existing.isAdmin,
    };
    if (!isDeepStrictEqual(stored, next)) {
      await tx
        .update(user)
        .set({ ...next, updatedAt: new Date() })
        .where(eq(user.id, imported.id));
      outcome = "updated";
    }

    const [credential] = await tx.select().from(account).where(eq(account.userId, imported.id));
    if (!imported.passwordHash) return outcome;
    if (!credential) {
      await insertPassword(tx, imported, imported.passwordHash);
      return "updated";
    }
    // -----
    // A password set in this app since the move is newer than the export's,
    // so only an imported hash is ever replaced.
    // -----
    const isImported = readImportedPasswordHash(credential.password ?? "") !== undefined;
    if (!isImported || credential.password === imported.passwordHash) return outcome;
    await tx
      .update(account)
      .set({ password: imported.passwordHash, updatedAt: new Date() })
      .where(eq(account.id, credential.id));
    return "updated";
  });
}

async function insertPassword(db: Db, imported: ImportedAccount, password: string): Promise<void> {
  await db.insert(account).values({
    id: imported.id,
    userId: imported.id,
    accountId: imported.id,
    providerId: "credential",
    password,
    createdAt: imported.createdAt,
    updatedAt: imported.createdAt,
  });
}
