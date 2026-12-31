import type { PageImageSlot, PageImages } from "@repo/contracts";
import { addPageImage, readPageImages, removePageImage } from "@repo/db";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery, Refused, type StorageError } from "#/lib/effect-runner";
import { releaseImage } from "#/lib/release-image";

import { storeImage } from "./store-image";

const COLUMNS = { avatar: "avatarImages", cover: "coverImages" } as const;

export const listPageImagesSvc = (deps: AppDeps, pageId: string): Effect.Effect<PageImages, DbError> =>
  Effect.gen(function* () {
    const images = yield* dbQuery(() => deps.db((db) => readPageImages(db, pageId)));
    if (!images) return yield* Effect.die(new Error("The Page is gone"));
    return images;
  });

export type PageImageAddress = { readonly pageId: string; readonly slot: PageImageSlot };

export const addPageImageSvc = (
  deps: AppDeps,
  { pageId, slot }: PageImageAddress,
  bytes: ArrayBuffer,
): Effect.Effect<PageImages, DbError | Refused | StorageError> =>
  Effect.gen(function* () {
    const address = yield* storeImage(deps, { pageId, slot, bytes });
    yield* dbQuery(() => deps.db((db) => addPageImage(db, pageId, COLUMNS[slot], address)));
    return yield* listPageImagesSvc(deps, pageId);
  });

export const removePageImageSvc = (
  deps: AppDeps,
  { pageId, slot }: PageImageAddress,
  address: string,
): Effect.Effect<PageImages, DbError | Refused | StorageError> =>
  Effect.gen(function* () {
    const removed = yield* dbQuery(() => deps.db((db) => removePageImage(db, pageId, COLUMNS[slot], address)));
    if (!removed) return yield* new Refused({ status: 404, code: "NOT_FOUND", message: "Not found" });
    yield* releaseImage(deps, address);
    return yield* listPageImagesSvc(deps, pageId);
  });
