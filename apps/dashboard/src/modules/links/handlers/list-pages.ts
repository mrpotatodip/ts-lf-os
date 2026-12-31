import type { OwnPageListItem } from "@repo/contracts";
import { listOwnPages } from "@repo/db";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery } from "#/lib/effect-runner";
import { previewUrl } from "#/lib/preview-url";

export const listPagesSvc = (deps: AppDeps, accountId: string): Effect.Effect<OwnPageListItem[], DbError> =>
  Effect.gen(function* () {
    const pages = yield* dbQuery(() => deps.db((db) => listOwnPages(db, accountId)));
    return pages.map(({ id, username }) => ({ id, username, previewUrl: previewUrl(deps.websiteUrl, username) }));
  });
