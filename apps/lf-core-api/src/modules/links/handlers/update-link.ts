import type { EditorLink, UpdateLinkBody } from "@repo/contracts";
import { type LinkKey, updateLink } from "@repo/db";
import { Effect } from "effect";
import { z } from "zod";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery, Refused } from "#/lib/effect-runner";

import { editorLink } from "#/lib/editor-link";

import { storedChange } from "./editor-link";

export const updateLinkSvc = (
  deps: AppDeps,
  address: LinkKey,
  body: UpdateLinkBody,
): Effect.Effect<EditorLink, DbError | Refused> =>
  Effect.gen(function* () {
    const changed = z.uuid().safeParse(address.linkId).success
      ? yield* dbQuery(() => deps.db((db) => updateLink(db, address, storedChange(body))))
      : undefined;
    if (!changed) return yield* new Refused({ status: 404, code: "NOT_FOUND", message: "Not found" });
    return editorLink(changed);
  });
