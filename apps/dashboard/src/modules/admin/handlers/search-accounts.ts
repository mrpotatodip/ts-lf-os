import { type AccountListItem, AccountListItemSchema } from "@repo/contracts";
import { findAccountsByUsername, type OnDb } from "@repo/db";
import { Effect } from "effect";

import { type DbError, dbQuery } from "#/lib/effect-runner";

export const searchAccountsSvc = (db: OnDb, username: string): Effect.Effect<AccountListItem[], DbError> =>
  dbQuery(() => db((on) => findAccountsByUsername(on, username))).pipe(
    Effect.map((rows) => AccountListItemSchema.array().parse(rows)),
  );
