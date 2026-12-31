import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { schema } from "@repo/db";
import { importAccounts } from "@repo/move";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { z } from "zod";

import { type AppDeps, buildWorker } from "#/app";

const migrationsFolder = fileURLToPath(new URL("../../../../packages/db/migrations", import.meta.url));
const ORIGIN = "http://localhost";

const client = new PGlite();
const db = drizzle(client, { schema, casing: "snake_case" });

// -----
// The sample in the README of github.com/firebase/scrypt: a public test
// vector, not the hash parameters of any real project.
// -----
const SAMPLE = {
  signerKey: "jxspr8Ki0RYycVU8zykbdLGjFQ3McFUH0uiiTvC8pVMXAn210wjLNmdZJzxUECKbm0QsEmYUSDzZvpjeJ9WmXA==",
  saltSeparator: "Bw==",
  rounds: 8,
  memCost: 14,
};
const PASSWORD = "user1password";
const HASHED = {
  salt: "42xEC+ixf3L2lw==",
  passwordHash: "lSrfV15cpx95/sZS2W9c9Kp6i/LVgQNDNC/qzrCnh1SAyZvqmZqAjTdn3aoItz+VHjoZilo78198JAdRuid5lQ==",
};

const stored = new Map<string, { bytes: number; contentType: string }>();

const deps: AppDeps = {
  db: (run) => run(db),
  auth: {
    url: ORIGIN,
    secret: "made-up-secret-of-thirty-two-bytes",
    firebaseScrypt: SAMPLE,
    sendEmail: () => Promise.resolve(),
  },
  websiteUrl: "http://website.localhost",
  images: {
    put: async (key, value, options) => {
      stored.set(key, { bytes: value.byteLength, contentType: options.httpMetadata.contentType });
      return {};
    },
    delete: async (key) => {
      stored.delete(key);
    },
  },
};
const worker = buildWorker(
  () => new Response("page"),
  () => deps,
);
const env = {
  HYPERDRIVE: { connectionString: "unused" },
  EMAIL: { send: () => Promise.resolve({ messageId: "unused" }) },
  IMAGES: deps.images,
  DASHBOARD_URL: ORIGIN,
  WEBSITE_URL: "unused",
  AUTH_SECRET: "unused",
  FIREBASE_SCRYPT_SIGNER_KEY: "unused",
  FIREBASE_SCRYPT_SALT_SEPARATOR: "unused",
  FIREBASE_SCRYPT_ROUNDS: "8",
  FIREBASE_SCRYPT_MEM_COST: "14",
};

type Send = { cookie?: string; origin?: string; body?: Uint8Array<ArrayBuffer> | string; type?: string };

const call = async (method: string, path: string, { cookie = "", origin = ORIGIN, body, type }: Send = {}) => {
  const response = await worker(
    new Request(`${ORIGIN}/api/${path}`, {
      method,
      headers: { origin, cookie, "content-type": type ?? "application/json" },
      body: body ?? null,
    }),
    env,
  );
  return { status: response.status, body: await response.json(), headers: response.headers };
};

const signIn = async (email: string) => {
  const answer = await call("POST", "session", { body: JSON.stringify({ email, password: PASSWORD }) });
  return answer.headers
    .getSetCookie()
    .map((line) => line.split(";")[0])
    .join("; ");
};

const addPage = async (email: string, username: string) => {
  const [owner] = await db.select({ id: schema.user.id }).from(schema.user).where(eq(schema.user.email, email));
  if (!owner) throw new Error("No Account");
  const [page] = await db
    .insert(schema.pages)
    .values({ accountId: owner.id, username, displayName: username })
    .returning({ id: schema.pages.id });
  if (!page) throw new Error("No Page was added");
  return page.id;
};

let ana = "";
let ben = "";
let anaPage = "";
let benPage = "";

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
  const creator = { ...HASHED, emailVerified: true };
  await importAccounts(
    db,
    JSON.stringify({
      users: [
        { ...creator, localId: "uid-ana", email: "ana@example.com" },
        { ...creator, localId: "uid-ben", email: "ben@example.com" },
      ],
    }),
  );
  anaPage = await addPage("ana@example.com", "AnaFixture");
  benPage = await addPage("ben@example.com", "BenFixture");
  ana = await signIn("ana@example.com");
  ben = await signIn("ben@example.com");
});

afterAll(async () => {
  await client.close();
});

beforeEach(async () => {
  stored.clear();
  await db.delete(schema.links);
  await db.update(schema.pages).set({ avatarImages: [], coverImages: [] });
});

const file = (header: number[], size = 64) => {
  const bytes = new Uint8Array(size);
  bytes.set(header);
  return bytes;
};
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG = [0xff, 0xd8, 0xff, 0xe0];
const GIF = [0x47, 0x49, 0x46, 0x38, 0x39, 0x61];
const WEBP = [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50];

const upload = (path: string, body: Uint8Array<ArrayBuffer>, send: Send = { cookie: ana }) =>
  call("POST", path, { type: "application/octet-stream", ...send, body });

const imagesAnswer = z.object({ data: z.object({ avatar: z.string().array(), cover: z.string().array() }) });
const imagesOf = async (pageId: string, cookie: string) =>
  imagesAnswer.parse((await call("GET", `pages/${pageId}/images`, { cookie })).body).data;

const keyOf = (address: string | undefined) => (address ?? "").replace("/-/images/", "");

describe("uploading an avatar or cover", () => {
  it.each([
    ["avatar", "PNG", PNG, "png", "image/png"],
    ["cover", "JPEG", JPEG, "jpg", "image/jpeg"],
    ["avatar", "GIF", GIF, "gif", "image/gif"],
    ["cover", "WebP", WEBP, "webp", "image/webp"],
  ] as const)("stores the %s given as %s under the Page", async (slot, _, header, ext, contentType) => {
    const answer = await upload(`pages/${anaPage}/images/${slot}`, file([...header]));

    expect(answer.status).toBe(201);
    const [address] = (await imagesOf(anaPage, ana))[slot];
    expect(address).toMatch(new RegExp(`^/-/images/pages/${anaPage}/${slot}-[\\w-]+\\.${ext}$`));
    expect(stored.get(keyOf(address))).toStrictEqual({ bytes: 64, contentType });
  });
});

const TOO_BIG = 2_202_010;

describe("an upload", () => {
  const nothingStored = async () => {
    expect(stored.size).toBe(0);
    expect(await imagesOf(anaPage, ana)).toStrictEqual({ avatar: [], cover: [] });
  };

  it("takes the type from the file, whatever the name and header say", async () => {
    const answer = await upload(`pages/${anaPage}/images/avatar?name=photo.final.v2.jpg`, file(PNG), {
      cookie: ana,
      type: "image/jpeg",
    });

    expect(answer.status).toBe(201);
    expect([...stored.values()]).toStrictEqual([{ bytes: 64, contentType: "image/png" }]);
    expect([...stored.keys()][0]).toMatch(/\.png$/);
  });

  it.each([
    ["an SVG", [0x3c, 0x73, 0x76, 0x67]],
    ["a web page named as an image", [0x3c, 0x68, 0x74, 0x6d, 0x6c]],
    ["a RIFF file that is no WebP", [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x41, 0x56, 0x45]],
    ["an empty file", []],
  ])("refuses %s", async (_, header) => {
    const answer = await upload(`pages/${anaPage}/images/avatar`, file(header, header.length), {
      cookie: ana,
      type: "image/png",
    });

    expect(answer).toMatchObject({ status: 415, body: { data: null, error: { code: "UNSUPPORTED_IMAGE" } } });
    await nothingStored();
  });

  it("is accepted just under 2.1 MB", async () => {
    const answer = await upload(`pages/${anaPage}/images/cover`, file(PNG, TOO_BIG - 1));

    expect(answer.status).toBe(201);
  });

  it("is refused at 2.1 MB and over", async () => {
    const answer = await upload(`pages/${anaPage}/images/cover`, file(PNG, TOO_BIG));

    expect(answer).toMatchObject({ status: 413, body: { data: null, error: { code: "IMAGE_TOO_LARGE" } } });
    await nothingStored();
  });

  it.each([
    ["without a sign-in", () => ({}), 401],
    ["by another Account", () => ({ cookie: ben }), 404],
    ["from another origin", () => ({ cookie: ana, origin: "http://elsewhere.localhost" }), 403],
  ])("is refused %s", async (_, send, status) => {
    const answer = await upload(`pages/${anaPage}/images/avatar`, file(PNG), send());

    expect(answer.status).toBe(status);
    await nothingStored();
  });
});

const remove = (path: string, address: string, cookie = ana) =>
  call("DELETE", path, { cookie, body: JSON.stringify({ address }) });

const addAvatar = async () => {
  await upload(`pages/${anaPage}/images/avatar`, file(PNG));
  return (await imagesOf(anaPage, ana)).avatar.at(-1) ?? "";
};

describe("removing an avatar or cover image", () => {
  const avatar = () => `pages/${anaPage}/images/avatar`;

  it("takes it off the Page and deletes its file, leaving the others", async () => {
    const first = await addAvatar();
    const second = await addAvatar();

    const answer = await remove(avatar(), first);

    expect(answer).toMatchObject({ status: 200, body: { data: { avatar: [second] }, error: null } });
    expect([...stored.keys()]).toStrictEqual([keyOf(second)]);
  });

  it("keeps a file another Page still shows", async () => {
    const shared = await addAvatar();
    await db
      .update(schema.pages)
      .set({ avatarImages: [shared] })
      .where(eq(schema.pages.id, benPage));

    await remove(avatar(), shared);

    expect([...stored.keys()]).toStrictEqual([keyOf(shared)]);
  });

  it("is refused to another Account, and through their own Page", async () => {
    const mine = await addAvatar();

    const direct = await remove(avatar(), mine, ben);
    const sideways = await remove(`pages/${benPage}/images/avatar`, mine, ben);

    expect([direct.status, sideways.status]).toStrictEqual([404, 404]);
    expect((await imagesOf(anaPage, ana)).avatar).toStrictEqual([mine]);
    expect([...stored.keys()]).toStrictEqual([keyOf(mine)]);
  });
});

const linkImages = z.object({ id: z.string(), image: z.string(), images: z.string().array() });

const addLink = async () => {
  const answer = await call("POST", `pages/${anaPage}/links`, { cookie: ana, body: "{}" });
  return z.object({ data: linkImages }).parse(answer.body).data.id;
};

const theLink = async () => {
  const answer = await call("GET", `pages/${anaPage}/links`, { cookie: ana });
  return z.object({ data: linkImages.array() }).parse(answer.body).data[0];
};

const one = (id: string) => `pages/${anaPage}/links/${id}/image`;
const many = (id: string) => `pages/${anaPage}/links/${id}/images`;

const put = (path: string, body: Uint8Array<ArrayBuffer>, cookie = ana) =>
  call("PUT", path, { cookie, type: "application/octet-stream", body });

describe("the image of a Link", () => {
  it("is replaced by an upload, and the old file is deleted", async () => {
    const id = await addLink();
    await put(one(id), file(PNG));
    const before = (await theLink())?.image;

    const answer = await put(one(id), file(JPEG));

    expect(answer.status).toBe(200);
    const after = (await theLink())?.image;
    expect(after).toMatch(new RegExp(`^/-/images/pages/${anaPage}/link-[\\w-]+\\.jpg$`));
    expect(after).not.toBe(before);
    expect([...stored.keys()]).toStrictEqual([keyOf(after)]);
  });

  it("goes back to the default when removed", async () => {
    const id = await addLink();
    await put(one(id), file(PNG));

    const answer = await call("DELETE", one(id), { cookie: ana });

    expect(answer).toMatchObject({ status: 200, body: { data: { image: "/default/default.png" } } });
    expect(stored.size).toBe(0);
  });

  it("is kept when another Account uploads to it or removes it", async () => {
    const id = await addLink();
    await put(one(id), file(PNG));
    const before = [...stored.keys()];

    const replaced = await put(one(id), file(JPEG), ben);
    const removed = await call("DELETE", one(id), { cookie: ben });
    const sideways = await put(`pages/${benPage}/links/${id}/image`, file(JPEG), ben);

    expect([replaced.status, removed.status, sideways.status]).toStrictEqual([404, 404, 404]);
    expect([...stored.keys()]).toStrictEqual(before);
  });
});

describe("the several images of a Link", () => {
  it("are added in the order uploaded and removed one at a time", async () => {
    const id = await addLink();
    await upload(many(id), file(PNG));
    await upload(many(id), file(JPEG));
    const [first = "", second = ""] = (await theLink())?.images ?? [];

    const answer = await remove(many(id), first);

    expect(answer).toMatchObject({ status: 200, body: { data: { images: [second] } } });
    expect([first.endsWith(".png"), second.endsWith(".jpg")]).toStrictEqual([true, true]);
    expect([...stored.keys()]).toStrictEqual([keyOf(second)]);
  });

  it("are not reached by another Account", async () => {
    const id = await addLink();
    await upload(many(id), file(PNG));
    const [mine = ""] = (await theLink())?.images ?? [];

    const added = await upload(many(id), file(JPEG), { cookie: ben });
    const removed = await remove(many(id), mine, ben);

    expect([added.status, removed.status]).toStrictEqual([404, 404]);
    expect((await theLink())?.images).toStrictEqual([mine]);
  });
});

const reorder = (id: string, order: string[], cookie = ana) =>
  call("PATCH", many(id), { cookie, body: JSON.stringify({ order }) });

const addThree = async () => {
  const id = await addLink();
  for (const header of [PNG, JPEG, GIF]) await upload(many(id), file(header));
  const [first = "", second = "", third = ""] = (await theLink())?.images ?? [];
  return { id, first, second, third };
};

describe("reordering the images of a Link", () => {
  it("shows them in the new order and keeps every file", async () => {
    const { id, first, second, third } = await addThree();

    const answer = await reorder(id, [third, first, second]);

    expect(answer).toMatchObject({ status: 200, body: { data: { images: [third, first, second] }, error: null } });
    expect((await theLink())?.images).toStrictEqual([third, first, second]);
    expect(stored.size).toBe(3);
  });

  it.each([
    ["leaves one out", (images: string[]) => images.slice(1)],
    ["names one twice", ([first = "", second = ""]: string[]) => [first, first, second]],
    ["names a file the Link does not show", (images: string[]) => [...images.slice(1), "/-/images/elsewhere.png"]],
  ])("is refused when the order %s", async (_, change) => {
    const { id, first, second, third } = await addThree();

    const answer = await reorder(id, change([first, second, third]));

    expect(answer).toMatchObject({ status: 409, body: { error: { code: "IMAGES_CHANGED" } } });
    expect((await theLink())?.images).toStrictEqual([first, second, third]);
  });

  it("is refused to another Account", async () => {
    const { id, first, second, third } = await addThree();

    const answer = await reorder(id, [third, second, first], ben);

    expect(answer.status).toBe(404);
    expect((await theLink())?.images).toStrictEqual([first, second, third]);
  });
});

describe("deleting a Link", () => {
  it("deletes its files", async () => {
    const id = await addLink();
    await put(one(id), file(PNG));
    await upload(many(id), file(JPEG));

    await call("DELETE", `pages/${anaPage}/links/${id}`, { cookie: ana });

    expect(stored.size).toBe(0);
  });
});
