import { ownsPage } from "@repo/db";
import { Effect } from "effect";
import { z } from "zod";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery, Refused } from "#/lib/effect-runner";

export const checkOwnPageSvc = (
  deps: AppDeps,
  accountId: string,
  pageId: string,
): Effect.Effect<void, DbError | Refused> =>
  Effect.gen(function* () {
    const owned =
      z.uuid().safeParse(pageId).success && (yield* dbQuery(() => deps.db((db) => ownsPage(db, accountId, pageId))));
    if (!owned) return yield* new Refused({ status: 404, code: "NOT_FOUND", message: "Not found" });
  });
