import { ownsPage } from "@repo/db";
import { Effect } from "effect";
import { createMiddleware } from "hono/factory";
import { z } from "zod";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery, Refused, runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

const checkOwnPage = (deps: AppDeps, accountId: string, pageId: string): Effect.Effect<void, DbError | Refused> =>
  Effect.gen(function* () {
    const owned =
      z.uuid().safeParse(pageId).success && (yield* dbQuery(() => deps.db((db) => ownsPage(db, accountId, pageId))));
    if (!owned) return yield* new Refused({ status: 404, code: "NOT_FOUND", message: "Not found" });
  });

export const requireOwnPage = createMiddleware<AppEnv, "/:pageId/*">(async (c, next) => {
  await runEffect(checkOwnPage(c.get("deps"), c.get("accountId"), c.req.param("pageId")));
  await next();
});
