import { IMAGE_PATH } from "@repo/contracts";
import { isImageUsed } from "@repo/db";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery, type StorageError, storageCall } from "#/lib/effect-runner";

// -----
// A copied Page shows the same image as its source, so a stored file goes only
// when nothing names it. A default or an outside address is never a stored file.
// -----
export const releaseImage = (deps: AppDeps, address: string): Effect.Effect<void, DbError | StorageError> =>
  Effect.gen(function* () {
    if (!address.startsWith(IMAGE_PATH)) return;
    if (yield* dbQuery(() => deps.db((db) => isImageUsed(db, address)))) return;
    yield* storageCall(() => deps.images.delete(address.slice(IMAGE_PATH.length)));
  });
