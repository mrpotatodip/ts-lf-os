import type { OwnPageListItem } from "@repo/contracts";
import { copyPage } from "@repo/db";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery, Refused } from "#/lib/effect-runner";
import { previewUrl } from "#/lib/preview-url";
import { requirePro } from "#/lib/require-pro";

const TAKEN = { status: 409, code: "USERNAME_TAKEN", message: "That Username is taken" } as const;

export const copyPageSvc = (
  deps: AppDeps,
  sourcePageId: string,
  username: string,
): Effect.Effect<OwnPageListItem, DbError | Refused> =>
  Effect.gen(function* () {
    yield* requirePro(deps, sourcePageId);
    const added = yield* dbQuery(() => deps.db((db) => copyPage(db, sourcePageId, username)));
    if (added === "username-taken") return yield* new Refused(TAKEN);
    return { id: added.id, username, previewUrl: previewUrl(deps.websiteUrl, username) };
  });
