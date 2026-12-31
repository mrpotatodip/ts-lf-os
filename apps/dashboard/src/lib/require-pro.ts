import { readPageDesign } from "@repo/db";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery, Refused } from "#/lib/effect-runner";

const PRO_ONLY = { status: 403, code: "PRO_ONLY", message: "You need a Pro Account to use this feature" } as const;

export const requirePro = (deps: AppDeps, pageId: string): Effect.Effect<void, DbError | Refused> =>
  Effect.gen(function* () {
    const design = yield* dbQuery(() => deps.db((db) => readPageDesign(db, pageId)));
    if (!design?.isPro) return yield* new Refused(PRO_ONLY);
  });
