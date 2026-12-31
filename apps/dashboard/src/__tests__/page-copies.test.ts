import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { EditorLinkSchema, OwnPageListItemSchema } from "@repo/contracts";
import { schema } from "@repo/db";
import { importAccounts } from "@repo/move";
import { eq, ne } from "drizzle-orm";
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

const stored = new Set<string>();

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
    put: async (key) => {
      stored.add(key);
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

type Send = { cookie?: string; origin?: string; body?: Uint8Array<ArrayBuffer> | string };

const call = async (method: string, path: string, { cookie = "", origin = ORIGIN, body }: Send = {}) => {
  const response = await worker(
    new Request(`${ORIGIN}/api/${path}`, {
      method,
      headers: { origin, cookie, "content-type": "application/json" },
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

const DESIGN = {
  about: "Made-up about text",
  tags: "maps, ink",
  theme: "dark",
  screen: "preview",
  backgroundColor: "#e91e63",
  metaTitle: "Fixture Studio",
  metaDescription: "Made-up maps",
  googleAnalyticsId: "G-FIXTURE123",
  mallowUsername: "fixture_mallow",
  dripUsername: "fixture_drip",
  fonts: { name: { family: "font-Profile_Playfair", weight: "font-bold", style: "italic" } },
};

let ana = "";
let ben = "";
let anaPage = "";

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
  const [owner] = await db
    .select({ id: schema.user.id })
    .from(schema.user)
    .where(eq(schema.user.email, "ana@example.com"));
  if (!owner) throw new Error("No Account");
  const [page] = await db
    .insert(schema.pages)
    .values({ accountId: owner.id, username: "AnaFixture", displayName: "Ana Fixture", tag: "@ana", ...DESIGN })
    .returning({ id: schema.pages.id });
  if (!page) throw new Error("No Page was added");
  anaPage = page.id;
  await db.insert(schema.links).values([
    { pageId: anaPage, position: 0, size: 2, label: "Fixture one", url: "https://example.com/one" },
    { pageId: anaPage, position: 1, size: 4, label: "Fixture two", hidden: true },
  ]);
  ana = await signIn("ana@example.com");
  ben = await signIn("ben@example.com");
});

afterAll(async () => {
  await client.close();
});

const setPro = (isPro: boolean) =>
  db.update(schema.user).set({ isPro }).where(eq(schema.user.email, "ana@example.com"));

beforeEach(async () => {
  await db.delete(schema.pages).where(ne(schema.pages.id, anaPage));
  await setPro(true);
});

const copy = (username: string, send: Send = { cookie: ana }, source = anaPage) =>
  call("POST", `pages/${source}/copies`, { ...send, body: JSON.stringify({ username }) });

const copied = async (username: string) =>
  z.object({ data: OwnPageListItemSchema }).parse((await copy(username)).body).data.id;

const ownPages = async (cookie = ana) =>
  z.object({ data: OwnPageListItemSchema.array() }).parse((await call("GET", "pages", { cookie })).body).data;

const usernames = async (cookie = ana) => (await ownPages(cookie)).map((page) => page.username);

const designOf = async (pageId: string) => (await call("GET", `pages/${pageId}/design`, { cookie: ana })).body;

const linksOf = async (pageId: string) =>
  z
    .object({ data: EditorLinkSchema.omit({ id: true }).array() })
    .parse((await call("GET", `pages/${pageId}/links`, { cookie: ana })).body).data;

describe("a new Page copied by a Pro creator", () => {
  it("belongs to the same Account under the new Username and has Pro", async () => {
    const answer = await copy("Ana Two");

    expect(answer).toMatchObject({
      status: 201,
      body: { data: { username: "ana_two", previewUrl: "http://website.localhost/ana_two?preview" }, error: null },
    });
    expect(await usernames()).toStrictEqual(["AnaFixture", "ana_two"]);
    expect(await usernames(ben)).toStrictEqual([]);
    const [, added] = await ownPages();
    expect(await designOf(added?.id ?? "")).toMatchObject({ data: { isPro: true } });
  });

  it("shows the design and Links of its source, named after its Username", async () => {
    const added = await copied("ana_two");

    expect(await designOf(added)).toMatchObject({ data: { ...DESIGN, displayName: "ana_two" } });
    expect(await linksOf(added)).toMatchObject([
      { size: 2, label: "Fixture one", url: "https://example.com/one", hidden: false },
      { size: 4, label: "Fixture two", hidden: true },
    ]);
    const [row] = await db.select({ tag: schema.pages.tag }).from(schema.pages).where(eq(schema.pages.id, added));
    expect(row).toStrictEqual({ tag: "@ana_two" });
  });

  it("is edited on its own, leaving its source as it was", async () => {
    const before = await linksOf(anaPage);
    const added = await copied("ana_two");

    await call("PATCH", `pages/${added}/design`, { cookie: ana, body: JSON.stringify({ about: "Made-up other" }) });
    await call("POST", `pages/${added}/links`, { cookie: ana, body: "{}" });

    expect(await designOf(added)).toMatchObject({ data: { about: "Made-up other" } });
    expect(await linksOf(added)).toHaveLength(3);
    expect(await designOf(anaPage)).toMatchObject({ data: { about: "Made-up about text" } });
    expect(await linksOf(anaPage)).toStrictEqual(before);
  });
});

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe("an image the two Pages show", () => {
  it("stays stored until both have removed it", async () => {
    await call("POST", `pages/${anaPage}/images/avatar`, { cookie: ana, body: PNG });
    const added = await copied("ana_two");
    const [key = ""] = stored;
    const address = JSON.stringify({ address: `/-/images/${key}` });

    await call("DELETE", `pages/${anaPage}/images/avatar`, { cookie: ana, body: address });
    expect([...stored]).toStrictEqual([key]);

    await call("DELETE", `pages/${added}/images/avatar`, { cookie: ana, body: address });
    expect([...stored]).toStrictEqual([]);
  });
});

describe("a Username for a new Page", () => {
  it.each(["AnaFixture", "anafixture", "ANAFIXTURE"])("is refused when taken: %s", async (username) => {
    const answer = await copy(username);

    expect(answer).toMatchObject({ status: 409, body: { data: null, error: { code: "USERNAME_TAKEN" } } });
    expect(await usernames()).toStrictEqual(["AnaFixture"]);
  });

  it.each(["admin", "DB", "login", "two words.html", "a-b", "", "a".repeat(51)])(
    "is refused when reserved or not allowed: %j",
    async (username) => {
      const answer = await copy(username);

      expect(answer).toMatchObject({ status: 400, body: { error: { code: "VALIDATION_ERROR" } } });
      expect(await usernames()).toStrictEqual(["AnaFixture"]);
    },
  );
});

describe("the source of a new Page", () => {
  const NOT_FOUND = { status: 404, body: { data: null, error: { code: "NOT_FOUND" } } };

  it("cannot be another Account's Page, even for a Pro Account", async () => {
    await db.update(schema.user).set({ isPro: true }).where(eq(schema.user.email, "ben@example.com"));

    const answer = await copy("ben_two", { cookie: ben });

    expect(answer).toMatchObject(NOT_FOUND);
    expect(await usernames(ben)).toStrictEqual([]);
  });

  it.each([
    ["without a sign-in", {}, 401, "NOT_SIGNED_IN"],
    ["from another site", { origin: "https://example.com" }, 403, "FOREIGN_ORIGIN"],
  ])("cannot be copied %s", async (_, send, status, code) => {
    const answer = await copy("ana_two", send);

    expect(answer).toMatchObject({ status, body: { error: { code } } });
    expect(await usernames()).toStrictEqual(["AnaFixture"]);
  });
});

describe("a creator without Pro", () => {
  it("adds no Page", async () => {
    await setPro(false);

    const answer = await copy("ana_two");

    expect(answer).toMatchObject({ status: 403, body: { data: null, error: { code: "PRO_ONLY" } } });
    expect(await usernames()).toStrictEqual(["AnaFixture"]);
  });
});
