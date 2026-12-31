import type { EditorLink } from "@repo/contracts";
import { readEditorLinks } from "@repo/db";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery } from "#/lib/effect-runner";

import { editorLink } from "#/lib/editor-link";

export const listLinksSvc = (deps: AppDeps, pageId: string): Effect.Effect<EditorLink[], DbError> =>
  Effect.gen(function* () {
    const links = yield* dbQuery(() => deps.db((db) => readEditorLinks(db, pageId)));
    return links.map(editorLink);
  });
