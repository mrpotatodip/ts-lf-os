import { DEFAULT_LINK_IMAGE, type EditorLink, EditorLinkSchema } from "@repo/contracts";
import { addLinkImage, removeLinkImage, reorderLinkImages, replaceLinkImage } from "@repo/db";
import { Effect } from "effect";
import { z } from "zod";

import type { AppDeps } from "#/app";
import { type DbError, dbQuery, Refused, type StorageError } from "#/lib/effect-runner";
import { releaseImage } from "#/lib/release-image";

import { storeImage } from "./store-image";

const NOT_FOUND = { status: 404, code: "NOT_FOUND", message: "Not found" } as const;

export type LinkPlace = { readonly pageId: string; readonly linkId: string };

type StoredLink = NonNullable<Awaited<ReturnType<typeof addLinkImage>>>;

const editorLink = (stored: StoredLink): EditorLink =>
  EditorLinkSchema.parse({
    ...stored,
    startsAt: stored.startsAt?.toISOString() ?? null,
    endsAt: stored.endsAt?.toISOString() ?? null,
  });

const knownLink = (place: LinkPlace): Effect.Effect<LinkPlace, Refused> =>
  Effect.gen(function* () {
    if (!z.uuid().safeParse(place.linkId).success) return yield* new Refused(NOT_FOUND);
    return place;
  });

export const setLinkImageSvc = (
  deps: AppDeps,
  place: LinkPlace,
  bytes: ArrayBuffer,
): Effect.Effect<EditorLink, DbError | Refused | StorageError> =>
  Effect.gen(function* () {
    const known = yield* knownLink(place);
    const address = yield* storeImage(deps, { pageId: known.pageId, slot: "link", bytes });
    const replaced = yield* dbQuery(() => deps.db((db) => replaceLinkImage(db, known, address)));
    if (!replaced) {
      yield* releaseImage(deps, address);
      return yield* new Refused(NOT_FOUND);
    }
    yield* releaseImage(deps, replaced.previous);
    return editorLink(replaced.link);
  });

export const resetLinkImageSvc = (
  deps: AppDeps,
  place: LinkPlace,
): Effect.Effect<EditorLink, DbError | Refused | StorageError> =>
  Effect.gen(function* () {
    const known = yield* knownLink(place);
    const replaced = yield* dbQuery(() => deps.db((db) => replaceLinkImage(db, known, DEFAULT_LINK_IMAGE)));
    if (!replaced) return yield* new Refused(NOT_FOUND);
    yield* releaseImage(deps, replaced.previous);
    return editorLink(replaced.link);
  });

export const addLinkImageSvc = (
  deps: AppDeps,
  place: LinkPlace,
  bytes: ArrayBuffer,
): Effect.Effect<EditorLink, DbError | Refused | StorageError> =>
  Effect.gen(function* () {
    const known = yield* knownLink(place);
    const address = yield* storeImage(deps, { pageId: known.pageId, slot: "link", bytes });
    const link = yield* dbQuery(() => deps.db((db) => addLinkImage(db, known, address)));
    if (!link) {
      yield* releaseImage(deps, address);
      return yield* new Refused(NOT_FOUND);
    }
    return editorLink(link);
  });

const CHANGED = { status: 409, code: "IMAGES_CHANGED", message: "Your images changed. Reload and try again." } as const;

export const reorderLinkImagesSvc = (
  deps: AppDeps,
  place: LinkPlace,
  order: string[],
): Effect.Effect<EditorLink, DbError | Refused> =>
  Effect.gen(function* () {
    const known = yield* knownLink(place);
    const reordered = yield* dbQuery(() => deps.db((db) => reorderLinkImages(db, known, order)));
    if (!reordered) return yield* new Refused(NOT_FOUND);
    if (!reordered.link) return yield* new Refused(CHANGED);
    return editorLink(reordered.link);
  });

export const removeLinkImageSvc = (
  deps: AppDeps,
  place: LinkPlace,
  address: string,
): Effect.Effect<EditorLink, DbError | Refused | StorageError> =>
  Effect.gen(function* () {
    const known = yield* knownLink(place);
    const link = yield* dbQuery(() => deps.db((db) => removeLinkImage(db, known, address)));
    if (!link) return yield* new Refused(NOT_FOUND);
    yield* releaseImage(deps, address);
    return editorLink(link);
  });
