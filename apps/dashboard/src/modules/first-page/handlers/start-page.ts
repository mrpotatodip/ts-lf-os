import { KeptUsernameSchema, type OwnPageListItem } from "@repo/contracts";
import { addFirstPage, readAccountName } from "@repo/db";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery, Refused } from "#/lib/effect-runner";
import { previewUrl } from "#/lib/preview-url";

const REFUSALS = {
  "not-allowed": { status: 400, code: "USERNAME_NOT_ALLOWED", message: "That Username is not allowed" },
  "has-page": { status: 409, code: "PAGE_EXISTS", message: "You already have a Page" },
  "username-taken": { status: 409, code: "USERNAME_TAKEN", message: "That Username is taken" },
} as const;

export const startPageSvc = (deps: AppDeps, accountId: string): Effect.Effect<OwnPageListItem, DbError | Refused> =>
  Effect.gen(function* () {
    const username = yield* dbQuery(() => deps.db((db) => readAccountName(db, accountId)));
    if (!KeptUsernameSchema.safeParse(username).success) return yield* new Refused(REFUSALS["not-allowed"]);
    const added = yield* dbQuery(() => deps.db((db) => addFirstPage(db, accountId, username)));
    if (added === "has-page" || added === "username-taken") return yield* new Refused(REFUSALS[added]);
    return { id: added.id, username, previewUrl: previewUrl(deps.websiteUrl, username) };
  });
