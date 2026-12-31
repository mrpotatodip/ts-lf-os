import type { CreateLinkBody, EditorLink } from "@repo/contracts";
import { insertTopLink } from "@repo/db";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery } from "#/lib/effect-runner";

import { editorLink, storedChange } from "./editor-link";

const DEFAULT_IMAGE = "/default/default.png";

export const createLinkSvc = (
  deps: AppDeps,
  pageId: string,
  body: CreateLinkBody,
): Effect.Effect<EditorLink, DbError> =>
  Effect.gen(function* () {
    const fields = { image: DEFAULT_IMAGE, ...storedChange(body), size: body.size ?? 4 };
    const added = yield* dbQuery(() => deps.db((db) => insertTopLink(db, pageId, fields)));
    if (!added) return yield* Effect.die(new Error("No Link was added"));
    return editorLink(added);
  });
