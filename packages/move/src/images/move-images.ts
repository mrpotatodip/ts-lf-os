import { IMAGE_PATH } from "@repo/contracts";
import type { OnDb } from "@repo/db";

import { pointsAtFirebase, sourcePathOf } from "./addresses.ts";
import { copyPlanned } from "./copy.ts";
import { egressUsd, totalOf } from "./cost.ts";
import { lineOf, stemOf, stemOfKey } from "./keys.ts";
import { pageFinder, planCopy } from "./plan.ts";
import { readRows, type Reference, referencesOf } from "./references.ts";
import { rewriteRows } from "./rewrite.ts";
import type { ImageSource, ImageTarget, SourceObject } from "./storage.ts";

function pathFinder(bucket: string, objects: Map<string, SourceObject>) {
  const lines = new Map(
    [...objects.values()].map((object) => [lineOf(stemOf(object.path, object.fingerprint)), object.path]),
  );
  return (address: string) =>
    address.startsWith(IMAGE_PATH) ? lines.get(lineOf(stemOfKey(address))) : sourcePathOf(address, bucket);
}

function missingFiles(references: Reference[], bucket: string, objects: Map<string, SourceObject>) {
  return references.flatMap(({ username, field, address }) => {
    const file = sourcePathOf(address, bucket);
    return file === undefined || objects.has(file) ? [] : [{ username, field, file }];
  });
}

const stillAtFirebase = (references: Reference[]) =>
  references
    .filter(({ address }) => pointsAtFirebase(address))
    .map(({ username, field, address }) => ({ username, field, address }));

async function prepare(onDb: OnDb, source: ImageSource, target: ImageTarget) {
  const objects = new Map((await source.list()).map((object) => [object.path, object]));
  const stored = new Map((await target.keys()).map((key) => [stemOfKey(key), key]));
  const rows = await readRows(onDb);
  const references = referencesOf(rows);
  const pathOf = pathFinder(source.bucket, objects);
  const shown = references.map((reference) => ({ ...reference, path: pathOf(reference.address) ?? "" }));
  const plan = planCopy(objects, stored, pageFinder(rows, shown));
  const shownPaths = new Set(shown.map(({ path }) => path));
  const missing = missingFiles(references, source.bucket, objects);
  return { objects, pathOf, plan, shownPaths, missing };
}

export async function estimateImages(onDb: OnDb, source: ImageSource, target: ImageTarget) {
  const { objects, plan, shownPaths, missing } = await prepare(onDb, source, target);
  const toDownload = totalOf(plan.planned.map(({ object }) => object));
  return {
    files: totalOf([...objects.values()]),
    toDownload,
    shownByNoPage: totalOf([...objects.values()].filter(({ path }) => !shownPaths.has(path))),
    alreadyCopied: plan.keys.size,
    egressUsd: egressUsd(toDownload.bytes),
    missing,
    skipped: plan.skipped,
  };
}

export async function copyImages(onDb: OnDb, source: ImageSource, target: ImageTarget) {
  const { pathOf, plan, missing } = await prepare(onDb, source, target);
  const alreadyCopied = plan.keys.size;
  const { copied, failures } = await copyPlanned(plan, source, target);
  const rewritten = await rewriteRows(onDb, await readRows(onDb), (address) => {
    const key = plan.keys.get(pathOf(address) ?? "");
    return key ? `${IMAGE_PATH}${key}` : address;
  });
  const firebaseAddresses = stillAtFirebase(referencesOf(await readRows(onDb)));
  return { copied, alreadyCopied, rewritten, missing, firebaseAddresses, skipped: plan.skipped, failures };
}
