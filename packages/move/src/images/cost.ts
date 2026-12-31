const BYTES_PER_GIB = 1024 ** 3;

// -----
// Google Cloud Storage internet egress, per GiB, first 10 TiB, outside China
// and Australia. The source and date are in the README.
// -----
const USD_PER_GIB = 0.12;

export const egressUsd = (bytes: number) => Math.round((bytes / BYTES_PER_GIB) * USD_PER_GIB * 100) / 100;

export const totalOf = (files: readonly { readonly bytes: number }[]) => ({
  count: files.length,
  bytes: files.reduce((sum, file) => sum + file.bytes, 0),
});
