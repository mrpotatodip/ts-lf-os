import { describe, expect, it } from "vitest";

import { gcsBucket, r2Bucket } from "../index.ts";

const answering = (...answers: Response[]) => {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetch = async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return answers.shift() ?? new Response("", { status: 500 });
  };
  return { fetch, calls };
};

const token = async () => "made-up-token";

describe("the Google Cloud Storage bucket", () => {
  it("lists every page of files with what tells a changed file apart", async () => {
    const { fetch, calls } = answering(
      Response.json({
        items: [{ name: "Ana/Ana-logo.png", size: "12", contentType: "image/png", md5Hash: "abc=" }],
        nextPageToken: "next",
      }),
      Response.json({ items: [{ name: "Ana/Ana-cover.png", size: "7", crc32c: "xyz=" }] }),
    );

    const files = await gcsBucket(fetch, "example-bucket", token).list();

    expect(files).toStrictEqual([
      { path: "Ana/Ana-logo.png", bytes: 12, contentType: "image/png", fingerprint: "abc=" },
      { path: "Ana/Ana-cover.png", bytes: 7, contentType: "", fingerprint: "xyz=:7" },
    ]);
    expect(calls.map(({ url }) => new URL(url).searchParams.get("pageToken"))).toStrictEqual([null, "next"]);
    expect(calls[0]?.init.headers).toStrictEqual({ authorization: "Bearer made-up-token" });
  });

  it("downloads a file by its path", async () => {
    const { fetch, calls } = answering(new Response(new Uint8Array([1, 2, 3])));

    const bytes = await gcsBucket(fetch, "example-bucket", token).read("Ana/Ana-logo.png");

    expect([...bytes]).toStrictEqual([1, 2, 3]);
    expect(calls[0]?.url).toBe(
      "https://storage.googleapis.com/storage/v1/b/example-bucket/o/Ana%2FAna-logo.png?alt=media",
    );
  });

  it.each([
    ["a listing", (bucket: ReturnType<typeof gcsBucket>) => bucket.list(), "Could not list the files: 403"],
    ["a download", (bucket: ReturnType<typeof gcsBucket>) => bucket.read("a/b.png"), "Could not read a file: 403"],
  ])("fails %s the bucket refuses", async (_case, ask, message) => {
    const { fetch } = answering(new Response("", { status: 403 }));

    await expect(ask(gcsBucket(fetch, "example-bucket", token))).rejects.toThrow(message);
  });
});

const BUCKET_URL = "https://account.example.com/sample-images";

const listing = (keys: string[], next = "") =>
  new Response(
    `<ListBucketResult>${keys.map((key) => `<Contents><Key>${key}</Key></Contents>`).join("")}${
      next ? `<NextContinuationToken>${next}</NextContinuationToken>` : ""
    }</ListBucketResult>`,
  );

describe("the R2 bucket", () => {
  it("lists every page of keys", async () => {
    const { fetch, calls } = answering(listing(["pages/a/logo-1.png"], "t/2="), listing(["pages/a/cover-2.jpg"]));

    const keys = await r2Bucket(fetch, BUCKET_URL).keys();

    expect(keys).toStrictEqual(["pages/a/logo-1.png", "pages/a/cover-2.jpg"]);
    expect(calls.map(({ url }) => url)).toStrictEqual([
      `${BUCKET_URL}?list-type=2`,
      `${BUCKET_URL}?list-type=2&continuation-token=t%2F2%3D`,
    ]);
  });

  it("stores a file with its content type", async () => {
    const { fetch, calls } = answering(new Response(""));

    await r2Bucket(fetch, BUCKET_URL).put("pages/a/logo-1.png", new Uint8Array([9]), "image/png");

    expect(calls).toStrictEqual([
      {
        url: `${BUCKET_URL}/pages/a/logo-1.png`,
        init: { method: "PUT", headers: { "content-type": "image/png" }, body: new Uint8Array([9]) },
      },
    ]);
  });

  it.each([
    ["a listing", (bucket: ReturnType<typeof r2Bucket>) => bucket.keys()],
    ["an upload", (bucket: ReturnType<typeof r2Bucket>) => bucket.put("k", new Uint8Array(), "image/png")],
  ])("fails %s the bucket refuses", async (_case, ask) => {
    const { fetch } = answering(new Response("", { status: 403 }));

    await expect(ask(r2Bucket(fetch, BUCKET_URL))).rejects.toThrow("403");
  });
});
