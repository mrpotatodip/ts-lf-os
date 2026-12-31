import type { ImageSource, ImageTarget, SourceObject } from "../index.ts";

export const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export const BUCKET = "sample-project.example-bucket";

export const addressOf = (path: string) =>
  `https://firebasestorage.googleapis.com/v0/b/${BUCKET}/o/${encodeURIComponent(path)}?alt=media&token=made-up`;

type SampleFile = { bytes: number[]; contentType: string };

export const png = (last = 0): SampleFile => ({ bytes: [...PNG, last], contentType: "image/png" });

export function openStorage(files: { [path: string]: SampleFile }) {
  const reads: string[] = [];
  const broken = new Set<string>();
  const stored = new Map<string, { bytes: number[]; contentType: string }>();
  const source: ImageSource = {
    bucket: BUCKET,
    list: async () =>
      Object.entries(files).map(([path, file]): SourceObject => ({
        path,
        bytes: file.bytes.length,
        contentType: file.contentType,
        fingerprint: file.bytes.join("."),
      })),
    read: async (path) => {
      reads.push(path);
      const file = files[path];
      if (!file || broken.has(path)) throw new Error("No such file");
      return new Uint8Array(file.bytes);
    },
  };
  const target: ImageTarget = {
    keys: async () => [...stored.keys()],
    put: async (key, bytes, contentType) => {
      stored.set(key, { bytes: [...bytes], contentType });
    },
  };
  return { files, source, target, reads, stored, broken };
}
