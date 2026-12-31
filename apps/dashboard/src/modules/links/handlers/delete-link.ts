import { deleteLink } from "@repo/db";
import { Effect } from "effect";
import { z } from "zod";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery, Refused, type StorageError } from "#/lib/effect-runner";
import { releaseImage } from "#/lib/release-image";

import type { LinkAddress } from "./update-link";

export const deleteLinkSvc = (
  deps: AppDeps,
  address: LinkAddress,
): Effect.Effect<void, DbError | Refused | StorageError> =>
  Effect.gen(function* () {
    const removed = z.uuid().safeParse(address.linkId).success
      ? yield* dbQuery(() => deps.db((db) => deleteLink(db, address.pageId, address.linkId)))
      : undefined;
    if (!removed) return yield* new Refused({ status: 404, code: "NOT_FOUND", message: "Not found" });
    for (const image of [removed.image, ...removed.images]) yield* releaseImage(deps, image);
  });
