import type { ImageBucket } from "#/app";

export const noImages: ImageBucket = {
  put: () => Promise.resolve({}),
  delete: () => Promise.resolve(),
};
