import type { EditorLink } from "@repo/contracts";
import { orderLinks, readEditorLinks } from "@repo/db";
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
    const current = yield* dbQuery(() => deps.db((db) => readEditorLinks(db, pageId)));
    const named = new Set(order);
    const isWholePage = order.length === current.length && named.size === order.length;
    if (!isWholePage || !current.every((link) => named.has(link.id))) return yield* new Refused(CHANGED);
    yield* dbQuery(() => deps.db((db) => orderLinks(db, pageId, order)));
    return yield* listLinksSvc(deps, pageId);
  });
