import type { PageDesign, UpdateDesignBody } from "@repo/contracts";
import { type DesignChange, updatePageDesign } from "@repo/db";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery, type Refused } from "#/lib/effect-runner";
import { requirePro } from "#/lib/require-pro";

import { readDesignSvc } from "./read-design";

const PRO_FIELDS = [
  "mallowUsername",
  "mallowWallet",
  "dripUsername",
  "dripWallet",
  "metaTitle",
  "metaDescription",
  "googleAnalyticsId",
  "fonts",
] as const;

export const updateDesignSvc = (
  deps: AppDeps,
  pageId: string,
  body: UpdateDesignBody,
): Effect.Effect<PageDesign, DbError | Refused> =>
  Effect.gen(function* () {
    if (PRO_FIELDS.some((field) => field in body)) yield* requirePro(deps, pageId);
    // SAFETY: a parsed body holds no key with an `undefined` value, so drizzle writes only what was sent.
    const change = body as DesignChange;
    yield* dbQuery(() => deps.db((db) => updatePageDesign(db, pageId, change)));
    return yield* readDesignSvc(deps, pageId);
  });
