import type { UpdatePasswordResetBody } from "@repo/contracts";
import { APIError } from "better-auth/api";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { authOn } from "#/lib/auth";
import { DbError, Refused } from "#/lib/effect-runner";

const CANNOT_RESET = { status: 400, code: "CANNOT_RESET", message: "Cannot reset password." } as const;

export const resetPasswordSvc = (
  deps: AppDeps,
  { token, password }: UpdatePasswordResetBody,
): Effect.Effect<void, DbError | Refused> =>
  Effect.tryPromise({
    try: async () => {
      await deps.db((on) => authOn(on, deps.auth).api.resetPassword({ body: { token, newPassword: password } }));
    },
    catch: (cause) => (cause instanceof APIError ? new Refused(CANNOT_RESET) : new DbError({ cause })),
  });
