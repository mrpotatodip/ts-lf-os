import { imageType } from "@repo/contracts";

import { stemOf } from "./keys.ts";
import type { FileNote, Plan, Planned } from "./plan.ts";
import type { ImageSource, ImageTarget } from "./storage.ts";

const AT_A_TIME = 8;

async function copyObject({ object, pageId }: Planned, source: ImageSource, target: ImageTarget) {
  const bytes = await source.read(object.path).catch(() => undefined);
  if (!bytes) return { reason: "Could not read the file" };
  if (bytes.length !== object.bytes) return { reason: "The download was incomplete" };
  const type = imageType(bytes);
  if (!type) return { reason: "Not an image" };
  const key = `pages/${pageId}/${stemOf(object.path, object.fingerprint)}.${type.extension}`;
  return target.put(key, bytes, type.contentType).then(
    () => ({ key }),
    () => ({ reason: "Could not store the file" }),
  );
}

export async function copyPlanned({ planned, keys }: Plan, source: ImageSource, target: ImageTarget) {
  const failures: FileNote[] = [];
  let copied = 0;
  const waiting = planned.values();
  const work = async () => {
    for (const next of waiting) {
      const outcome = await copyObject(next, source, target);
      if ("reason" in outcome) failures.push({ file: next.object.path, reason: outcome.reason });
      else {
        keys.set(next.object.path, outcome.key);
        copied += 1;
      }
    }
  };
  await Promise.all(Array.from({ length: AT_A_TIME }, work));
  return { copied, failures };
}
