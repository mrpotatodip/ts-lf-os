import { type CreateLinkBody, DEFAULT_LINK_IMAGE, type EditorLink } from "@repo/contracts";
import { insertTopLink } from "@repo/db";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery } from "#/lib/effect-runner";

import { editorLink } from "#/lib/editor-link";

import { storedChange } from "./editor-link";

export const createLinkSvc = (
  deps: AppDeps,
  pageId: string,
  body: CreateLinkBody,
): Effect.Effect<EditorLink, DbError> =>
  Effect.gen(function* () {
    const fields = { image: DEFAULT_LINK_IMAGE, ...storedChange(body), size: body.size ?? 4 };
    const added = yield* dbQuery(() => deps.db((db) => insertTopLink(db, pageId, fields)));
    if (!added) return yield* Effect.die(new Error("No Link was added"));
    return editorLink(added);
  });
