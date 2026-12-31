import { describe, expect, it } from "vitest";

import { buildWorker, type StoredImage } from "#/app";

const KEY = "pages/00000000-0000-4000-8000-000000000000/avatar-fixture.png";

const found = (): StoredImage => ({
  body: new Blob(["fixture bytes"]).stream(),
  httpEtag: '"fixture"',
  httpMetadata: { contentType: "image/png" },
});

const env = {
  HYPERDRIVE: { connectionString: "unused" },
  IMAGES: { get: async (key: string) => (key === KEY ? found() : null) },
};

const worker = buildWorker(
  () => new Response("page"),
  (bound) => ({ db: () => Promise.reject(new Error("No database is needed")), images: bound.IMAGES }),
);

const open = (path: string, method = "GET") => worker(new Request(`http://localhost${path}`, { method }), env);

describe("a stored image", () => {
  it("is served to anyone as the type it was stored with, cached for good", async () => {
    const answer = await open(`/-/images/${KEY}`);

    expect(answer.status).toBe(200);
    expect(await answer.text()).toBe("fixture bytes");
    expect(Object.fromEntries(answer.headers)).toStrictEqual({
      "cache-control": "public, max-age=31536000, immutable",
      "content-security-policy": "default-src 'none'; sandbox",
      "content-type": "image/png",
      etag: '"fixture"',
      "x-content-type-options": "nosniff",
    });
  });

  it.each([
    ["that is gone", "/-/images/pages/00000000-0000-4000-8000-000000000000/avatar-gone.png"],
    ["outside the image layout", "/-/images/backups/export.json"],
    ["by an empty name", "/-/images/"],
  ])("is not found %s", async (_, path) => {
    const answer = await open(path);

    expect(answer.status).toBe(404);
  });
});
