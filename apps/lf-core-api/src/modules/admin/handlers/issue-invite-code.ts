import type { InviteCode } from "@repo/contracts";
import { createInviteCode, type OnDb } from "@repo/db";
import { Effect } from "effect";

import { type DbError, dbQuery, Refused } from "#/lib/effect-runner";

const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LENGTH = 7;

const randomCode = () =>
  Array.from(crypto.getRandomValues(new Uint32Array(LENGTH)), (n) => ALPHABET[n % ALPHABET.length]).join("");

export const issueInviteCodeSvc = (db: OnDb, accountId: string): Effect.Effect<InviteCode, DbError | Refused> =>
  Effect.gen(function* () {
    const code = randomCode();
    const outcome = yield* dbQuery(() => db((on) => createInviteCode(on, code, accountId)));
    if (outcome === "no-host") {
      return yield* new Refused({ status: 404, code: "ACCOUNT_NOT_FOUND", message: "Account not found" });
    }
    return { code };
  });
