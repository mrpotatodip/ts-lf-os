import { z } from "zod";

import { COLLECTIONS } from "./firestore-export.ts";

type Json = z.core.util.JSONType;

export type Fetch = (input: string, init: RequestInit) => Promise<Response>;

const Fields = z.record(z.string(), z.json()).default({});

const ValueSchema = z.object({
  stringValue: z.string().optional(),
  timestampValue: z.string().optional(),
  referenceValue: z.string().optional(),
  bytesValue: z.string().optional(),
  booleanValue: z.boolean().optional(),
  integerValue: z.coerce.number().optional(),
  doubleValue: z.number().optional(),
  geoPointValue: z.json().optional(),
  arrayValue: z.object({ values: z.json().array().default([]) }).optional(),
  mapValue: z.object({ fields: Fields }).optional(),
});

const ListSchema = z.object({
  documents: z.object({ name: z.string(), fields: Fields }).array().default([]),
  nextPageToken: z.string().optional(),
});

function plainValue(stored: Json): Json {
  const value = ValueSchema.parse(stored);
  if (value.arrayValue) return value.arrayValue.values.map(plainValue);
  if (value.mapValue) return plainFields(value.mapValue.fields);
  const scalar =
    value.stringValue ??
    value.timestampValue ??
    value.referenceValue ??
    value.bytesValue ??
    value.booleanValue ??
    value.integerValue ??
    value.doubleValue;
  return scalar ?? value.geoPointValue ?? null;
}

const plainFields = (fields: { [name: string]: Json }): { [name: string]: Json } =>
  Object.fromEntries(Object.entries(fields).map(([name, value]) => [name, plainValue(value)]));

async function readCollection(fetch: Fetch, collectionUrl: string, collection: string, accessToken: string) {
  const documents: [id: string, fields: Json][] = [];
  let pageToken: string | undefined;
  do {
    const url = new URL(collectionUrl);
    url.searchParams.set("pageSize", "300");
    if (pageToken) url.searchParams.set("pageToken", pageToken);
    const response = await fetch(url.href, { headers: { authorization: `Bearer ${accessToken}` } });
    if (!response.ok) throw new Error(`Could not read ${collection}: ${response.status}`);
    const list = ListSchema.parse(await response.json());
    for (const { name, fields } of list.documents) {
      documents.push([name.slice(name.lastIndexOf("/") + 1), plainFields(fields)]);
    }
    pageToken = list.nextPageToken;
  } while (pageToken);
  return Object.fromEntries(documents);
}

export async function exportFirestore(fetch: Fetch, projectId: string, accessToken: string): Promise<string> {
  const root = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents`;
  const collections: [string, Json][] = [];
  for (const collection of COLLECTIONS) {
    collections.push([collection, await readCollection(fetch, `${root}/${collection}`, collection, accessToken)]);
  }
  return JSON.stringify(Object.fromEntries(collections));
}
