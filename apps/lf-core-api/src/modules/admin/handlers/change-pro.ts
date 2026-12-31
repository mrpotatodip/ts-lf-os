import { type Account, AccountSchema, type UpdateAccountBody } from "@repo/contracts";
import { type OnDb, updatePro } from "@repo/db";
import { Effect } from "effect";

import { type DbError, dbQuery, Refused } from "#/lib/effect-runner";

export const changeProSvc = (
  db: OnDb,
  accountId: string,
  change: UpdateAccountBody,
): Effect.Effect<Account, DbError | Refused> =>
  Effect.gen(function* () {
    const row = yield* dbQuery(() => db((on) => updatePro(on, accountId, change)));
    if (!row) {
      return yield* new Refused({ status: 404, code: "ACCOUNT_NOT_FOUND", message: "Account not found" });
    }
    return AccountSchema.parse(row);
  });
