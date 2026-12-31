import { IMAGE_PATH } from "@repo/contracts";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { Refused, type StorageError, storageCall } from "#/lib/effect-runner";

import { imageType } from "./image-type";

const UNSUPPORTED = {
  status: 415,
  code: "UNSUPPORTED_IMAGE",
  message: "Upload a JPEG, PNG, GIF or WebP image",
} as const;

export type NewImage = { readonly pageId: string; readonly slot: string; readonly bytes: ArrayBuffer };

export const storeImage = (
  deps: AppDeps,
  { pageId, slot, bytes }: NewImage,
): Effect.Effect<string, Refused | StorageError> =>
  Effect.gen(function* () {
    const type = imageType(new Uint8Array(bytes));
    if (!type) return yield* new Refused(UNSUPPORTED);
    const key = `pages/${pageId}/${slot}-${crypto.randomUUID()}.${type.extension}`;
    const httpMetadata = { contentType: type.contentType };
    yield* storageCall(() => deps.images.put(key, bytes, { httpMetadata }));
    return `${IMAGE_PATH}${key}`;
  });
