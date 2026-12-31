import { readIsAdmin } from "@repo/db";
import { Effect } from "effect";
import { createMiddleware } from "hono/factory";

import type { AppDeps } from "#/app";
import { authOn } from "#/lib/auth";
import { type DbError, dbQuery, Refused, runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

const requireAdminSvc = (deps: AppDeps, headers: Headers): Effect.Effect<void, DbError | Refused> =>
  Effect.gen(function* () {
    const isAdmin = yield* dbQuery(() =>
      deps.db(async (db) => {
        const current = await authOn(db, deps.auth).api.getSession({ headers });
        return current ? readIsAdmin(db, current.user.id) : null;
      }),
    );
    if (isAdmin === null) {
      return yield* new Refused({ status: 401, code: "NOT_SIGNED_IN", message: "You are not signed in" });
    }
    if (!isAdmin) return yield* new Refused({ status: 403, code: "NOT_ADMIN", message: "Only an Admin can do this" });
  });

export const requireAdmin = createMiddleware<AppEnv>(async (c, next) => {
  await runEffect(requireAdminSvc(c.get("deps"), c.req.raw.headers));
  await next();
});
