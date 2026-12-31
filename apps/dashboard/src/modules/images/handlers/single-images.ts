import type { BrandSlot } from "@repo/contracts";
import { replacePageImage, type SinglePageImage } from "@repo/db";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery, type Refused, type StorageError } from "#/lib/effect-runner";
import { releaseImage } from "#/lib/release-image";
import { requirePro } from "#/lib/require-pro";

import { storeImage } from "./store-image";

const BRAND_COLUMNS = { logo: "logoImage", favicon: "faviconImage" } as const;

type ImagePlace = { readonly pageId: string; readonly column: SinglePageImage };

const useImage = (
  deps: AppDeps,
  { pageId, column }: ImagePlace,
  address: string,
): Effect.Effect<string, DbError | StorageError> =>
  Effect.gen(function* () {
    const previous = yield* dbQuery(() => deps.db((db) => replacePageImage(db, pageId, column, address)));
    yield* releaseImage(deps, previous);
    return address;
  });

export const setBackgroundImageSvc = (
  deps: AppDeps,
  pageId: string,
  bytes: ArrayBuffer,
): Effect.Effect<{ backgroundImage: string }, DbError | Refused | StorageError> =>
  Effect.gen(function* () {
    const stored = yield* storeImage(deps, { pageId, slot: "background", bytes });
    return { backgroundImage: yield* useImage(deps, { pageId, column: "backgroundImage" }, stored) };
  });

export const removeBackgroundImageSvc = (
  deps: AppDeps,
  pageId: string,
): Effect.Effect<{ backgroundImage: string }, DbError | StorageError> =>
  Effect.gen(function* () {
    return { backgroundImage: yield* useImage(deps, { pageId, column: "backgroundImage" }, "") };
  });

export type BrandImagePlace = { readonly pageId: string; readonly slot: BrandSlot };

export const setBrandImageSvc = (
  deps: AppDeps,
  { pageId, slot }: BrandImagePlace,
  bytes: ArrayBuffer,
): Effect.Effect<{ address: string }, DbError | Refused | StorageError> =>
  Effect.gen(function* () {
    yield* requirePro(deps, pageId);
    const stored = yield* storeImage(deps, { pageId, slot, bytes });
    return { address: yield* useImage(deps, { pageId, column: BRAND_COLUMNS[slot] }, stored) };
  });

export const removeBrandImageSvc = (
  deps: AppDeps,
  { pageId, slot }: BrandImagePlace,
): Effect.Effect<{ address: string }, DbError | Refused | StorageError> =>
  Effect.gen(function* () {
    yield* requirePro(deps, pageId);
    return { address: yield* useImage(deps, { pageId, column: BRAND_COLUMNS[slot] }, "") };
  });
