import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { EditorLinkSchema, OwnPageListItemSchema } from "@repo/contracts";
import { schema } from "@repo/db";
import { importAccounts } from "@repo/move";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { z } from "zod";

import { type AppDeps, buildWorker } from "#/app";

import { SAMPLE } from "./firebase-sample";
import { noImages } from "./no-images";

const migrationsFolder = fileURLToPath(new URL("../../../../packages/db/migrations", import.meta.url));
const ORIGIN = "http://localhost";

const client = new PGlite();
const db = drizzle(client, { schema, casing: "snake_case" });

const PASSWORD = "user1password";
const HASHED = {
  salt: "42xEC+ixf3L2lw==",
  passwordHash: "lSrfV15cpx95/sZS2W9c9Kp6i/LVgQNDNC/qzrCnh1SAyZvqmZqAjTdn3aoItz+VHjoZilo78198JAdRuid5lQ==",
};

const deps: AppDeps = {
  db: (run) => run(db),
  auth: {
    url: ORIGIN,
    secret: "made-up-secret-of-thirty-two-bytes",
    firebaseScrypt: SAMPLE,
    sendEmail: () => Promise.resolve(),
  },
  websiteUrl: "http://website.localhost",
  images: noImages,
};
const worker = buildWorker(
  () => new Response("page"),
  () => deps,
);

const call = async (method: string, path: string, cookie = "", body?: string, origin = ORIGIN) => {
  const response = await worker(
    new Request(`${ORIGIN}/api/${path}`, {
      method,
      headers: { origin, cookie, "content-type": "application/json" },
      body: body ?? null,
    }),
    {
      HYPERDRIVE: { connectionString: "unused" },
      EMAIL: { send: () => Promise.resolve({ messageId: "unused" }) },
      IMAGES: noImages,
      DASHBOARD_URL: ORIGIN,
      WEBSITE_URL: "unused",
      AUTH_SECRET: "unused",
      FIREBASE_SCRYPT_SIGNER_KEY: "unused",
      FIREBASE_SCRYPT_SALT_SEPARATOR: "unused",
      FIREBASE_SCRYPT_ROUNDS: "8",
      FIREBASE_SCRYPT_MEM_COST: "14",
    },
  );
  const cookies = response.headers
    .getSetCookie()
    .map((line) => line.split(";")[0])
    .join("; ");
  return { status: response.status, body: await response.json(), cookies };
};

const NAMES = { ana: "AnaArt", bo: "api", cy: "", dee: "a/b", eli: "taken" };

const cookies: Record<string, string> = {};

const signIn = async (id: string) => {
  const body = JSON.stringify({ email: `${id}@example.com`, password: PASSWORD });
  return (await call("POST", "session", "", body)).cookies;
};

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
  const users = Object.entries(NAMES).map(([id, displayName]) => ({
    ...HASHED,
    localId: `uid-${id}`,
    email: `${id}@example.com`,
    emailVerified: true,
    displayName,
  }));
  await importAccounts(db, JSON.stringify({ users }));
  for (const id of Object.keys(NAMES)) cookies[id] = await signIn(id);
});

afterAll(async () => {
  await client.close();
});

beforeEach(async () => {
  await db.delete(schema.pages);
  await db.insert(schema.user).values({ id: "uid-ben", name: "Taken", email: "ben@example.com" }).onConflictDoNothing();
  await db.insert(schema.pages).values({ accountId: "uid-ben", username: "Taken", displayName: "Other" });
});

const start = (id: string) => call("POST", "first-page", cookies[id]);

const ownPages = async (id: string) =>
  z.object({ data: OwnPageListItemSchema.array() }).parse((await call("GET", "pages", cookies[id])).body).data;

describe("the first Page of a moved Account that has none", () => {
  it("is named by the Account's display name, spelled as it is, with the five starter Links", async () => {
    const answer = await start("ana");

    expect(answer).toMatchObject({
      status: 201,
      body: { data: { username: "AnaArt", previewUrl: "http://website.localhost/AnaArt?preview" }, error: null },
    });
    const [page] = await ownPages("ana");
    const links = z
      .object({ data: EditorLinkSchema.array() })
      .parse((await call("GET", `pages/${page?.id}/links`, cookies.ana)).body).data;
    expect(links.map((link) => [link.label, link.size])).toStrictEqual([
      ["Link #1", 2],
      ["Link #2", 2],
      ["Link #3", 2],
      ["Link #4", 2],
      ["Link #5", 4],
    ]);
    const design = await call("GET", `pages/${page?.id}/design`, cookies.ana);
    expect(design.body).toMatchObject({ data: { displayName: "AnaArt" } });
    const [row] = await db
      .select({ tag: schema.pages.tag, isPrimary: schema.pages.isPrimary })
      .from(schema.pages)
      .where(eq(schema.pages.username, "AnaArt"));
    expect(row).toStrictEqual({ tag: "@AnaArt", isPrimary: true });
  });

  it("is made once only", async () => {
    await start("ana");

    const again = await start("ana");

    expect(again).toMatchObject({ status: 409, body: { error: { code: "PAGE_EXISTS" } } });
    expect(await ownPages("ana")).toHaveLength(1);
  });

  it.each([
    ["a route's name", "bo"],
    ["empty", "cy"],
    ["holding a slash", "dee"],
  ])("is not made from a display name that is %s", async (_kind, id) => {
    const answer = await start(id);

    expect(answer).toMatchObject({ status: 400, body: { error: { code: "USERNAME_NOT_ALLOWED" } } });
    expect(await ownPages(id)).toStrictEqual([]);
  });

  it("does not take a Username another Page holds in other capitals", async () => {
    const answer = await start("eli");

    expect(answer).toMatchObject({ status: 409, body: { error: { code: "USERNAME_TAKEN" } } });
    expect(await ownPages("eli")).toStrictEqual([]);
  });

  it("needs a session and the dashboard's own origin", async () => {
    expect((await call("POST", "first-page")).status).toBe(401);
    expect((await call("POST", "first-page", cookies.ana, undefined, "http://other.example")).status).toBe(403);
    expect(await ownPages("ana")).toStrictEqual([]);
  });
});
