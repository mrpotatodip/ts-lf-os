import type { OnDb } from "@repo/db";
import { APIError } from "better-auth/api";
import { Effect } from "effect";

import { authOn, type AuthSettings } from "#/lib/auth";
import { DbError, Refused } from "#/lib/effect-runner";

export const NOT_VERIFIED = { status: 400, code: "NOT_VERIFIED", message: "Account cannot be verified." } as const;

export const verifyEmailSvc = (db: OnDb, auth: AuthSettings, token: string): Effect.Effect<void, DbError | Refused> =>
  Effect.tryPromise({
    try: async () => {
      await db((on) => authOn(on, auth).api.verifyEmail({ query: { token } }));
    },
    catch: (cause) => (cause instanceof APIError ? new Refused(NOT_VERIFIED) : new DbError({ cause })),
  });
