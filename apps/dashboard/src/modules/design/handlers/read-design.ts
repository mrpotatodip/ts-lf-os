import { type PageDesign, PageDesignSchema } from "@repo/contracts";
import { readPageDesign } from "@repo/db";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery } from "#/lib/effect-runner";

export const readDesignSvc = (deps: AppDeps, pageId: string): Effect.Effect<PageDesign, DbError> =>
  Effect.gen(function* () {
    const design = yield* dbQuery(() => deps.db((db) => readPageDesign(db, pageId)));
    if (!design) return yield* Effect.die(new Error("The Page is gone"));
    return PageDesignSchema.parse(design);
  });
