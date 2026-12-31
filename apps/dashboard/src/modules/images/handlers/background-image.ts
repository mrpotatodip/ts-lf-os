import { replaceBackgroundImage } from "@repo/db";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery, type Refused, type StorageError } from "#/lib/effect-runner";
import { releaseImage } from "#/lib/release-image";

import { storeImage } from "./store-image";

const useBackground = (
  deps: AppDeps,
  pageId: string,
  address: string,
): Effect.Effect<{ backgroundImage: string }, DbError | StorageError> =>
  Effect.gen(function* () {
    const previous = yield* dbQuery(() => deps.db((db) => replaceBackgroundImage(db, pageId, address)));
    yield* releaseImage(deps, previous);
    return { backgroundImage: address };
  });

export const setBackgroundImageSvc = (
  deps: AppDeps,
  pageId: string,
  bytes: ArrayBuffer,
): Effect.Effect<{ backgroundImage: string }, DbError | Refused | StorageError> =>
  Effect.gen(function* () {
    const address = yield* storeImage(deps, { pageId, slot: "background", bytes });
    return yield* useBackground(deps, pageId, address);
  });

export const removeBackgroundImageSvc = (
  deps: AppDeps,
  pageId: string,
): Effect.Effect<{ backgroundImage: string }, DbError | StorageError> => useBackground(deps, pageId, "");
