import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { authOn, type Later } from "#/lib/auth";
import { type DbError, dbQuery, Refused } from "#/lib/effect-runner";
import { isWithinLimit, TOO_MANY_TRIES } from "#/lib/rate-limit";

// -----
// The limit is counted for any address, known or not, so it tells nothing. The
// email goes out after the answer, so how long the answer takes does not tell
// a known email from an unknown one.
// -----
export const requestPasswordResetSvc = (
  deps: AppDeps,
  email: string,
  later: Later,
): Effect.Effect<void, DbError | Refused> =>
  Effect.gen(function* () {
    const isAllowed = yield* dbQuery(() => deps.db((on) => isWithinLimit(on, "reset-email", email)));
    if (!isAllowed) return yield* new Refused(TOO_MANY_TRIES);
    yield* dbQuery(() => deps.db((on) => authOn(on, deps.auth, later).api.requestPasswordReset({ body: { email } })));
  });
