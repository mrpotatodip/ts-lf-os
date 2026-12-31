import { type BrandSlot, IMAGE_PATH, imageType, type PageImageSlot } from "@repo/contracts";
import { Effect } from "effect";

import type { AppDeps } from "#/app";
import { type DbError, Refused, storageCall } from "#/lib/effect-runner";

const UNSUPPORTED = {
  status: 415,
  code: "UNSUPPORTED_IMAGE",
  message: "Upload a JPEG, PNG, GIF or WebP image",
} as const;

type ImageSlot = PageImageSlot | BrandSlot | "background" | "link";

export type NewImage = { readonly pageId: string; readonly slot: ImageSlot; readonly bytes: ArrayBuffer };

export const storeImageSvc = (
  deps: AppDeps,
  { pageId, slot, bytes }: NewImage,
): Effect.Effect<string, DbError | Refused> =>
  Effect.gen(function* () {
    const type = imageType(new Uint8Array(bytes));
    if (!type) return yield* new Refused(UNSUPPORTED);
    const key = `pages/${pageId}/${slot}-${crypto.randomUUID()}.${type.extension}`;
    const httpMetadata = { contentType: type.contentType };
    yield* storageCall(() => deps.images.put(key, bytes, { httpMetadata }));
    return `${IMAGE_PATH}${key}`;
  });
