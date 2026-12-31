import { describe, expect, it } from "vitest";

import { exportFirestore } from "../index.ts";

const NAMES = "projects/made-up/databases/(default)/documents";

const anaPage = {
  name: `${NAMES}/Profile/AnaArt`,
  fields: {
    uid: { stringValue: "uid-ana" },
    version: { integerValue: "2" },
    theme: { nullValue: null },
    created: { timestampValue: "2025-03-04T05:06:07Z" },
    links: {
      arrayValue: {
        values: [{ mapValue: { fields: { cols: { integerValue: "4" }, online: { booleanValue: false } } } }],
      },
    },
    gallery: { arrayValue: {} },
    meta: { mapValue: {} },
    ratio: { doubleValue: 0.5 },
  },
};

const answers = new Map<string, object>([
  ["Profile", { documents: [anaPage], nextPageToken: "second" }],
  ["Profile:second", { documents: [{ name: `${NAMES}/Profile/ben` }] }],
]);

const asked: string[] = [];

const answer = async (input: string, init: RequestInit) => {
  const url = new URL(input);
  const collection = url.pathname.split("/").at(-1) ?? "";
  const page = url.searchParams.get("pageToken");
  asked.push(`${new Headers(init.headers).get("authorization")} ${url.host}${url.pathname}`);
  return Response.json(answers.get(page ? `${collection}:${page}` : collection) ?? {});
};

const refuse = async () => new Response("denied", { status: 403 });

describe("the Firestore export", () => {
  it("writes every document of the collections the move reads, as plain values", async () => {
    const exported = await exportFirestore(answer, "made-up", "made-up-token");

    expect(JSON.parse(exported)).toStrictEqual({
      Profile: {
        AnaArt: {
          uid: "uid-ana",
          version: 2,
          theme: null,
          created: "2025-03-04T05:06:07Z",
          links: [{ cols: 4, online: false }],
          gallery: [],
          meta: {},
          ratio: 0.5,
        },
        ben: {},
      },
      Pro: {},
      Roles: {},
      Codes: {},
      Referal: {},
    });
    expect(asked[0]).toBe(
      "Bearer made-up-token firestore.googleapis.com/v1/projects/made-up/databases/(default)/documents/Profile",
    );
  });

  it("stops rather than writing part of the data when a read is refused", async () => {
    await expect(exportFirestore(refuse, "made-up", "made-up-token")).rejects.toThrow("Profile: 403");
  });
});
