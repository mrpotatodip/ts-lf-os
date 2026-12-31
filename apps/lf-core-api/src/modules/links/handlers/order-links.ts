import type { EditorLink } from "@repo/contracts";
import { orderLinks } from "@repo/db";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery, Refused } from "#/lib/effect-runner";

import { listLinksSvc } from "./list-links";

const CHANGED = { status: 409, code: "LINKS_CHANGED", message: "Your Links changed. Reload and try again." } as const;

export const orderLinksSvc = (
  deps: AppDeps,
  pageId: string,
  order: string[],
): Effect.Effect<EditorLink[], DbError | Refused> =>
  Effect.gen(function* () {
    if (new Set(order).size !== order.length) return yield* new Refused(CHANGED);
    const isOrdered = yield* dbQuery(() => deps.db((db) => orderLinks(db, pageId, order)));
    if (!isOrdered) return yield* new Refused(CHANGED);
    return yield* listLinksSvc(deps, pageId);
  });
