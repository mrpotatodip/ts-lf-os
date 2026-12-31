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

import { SAMPLE } from "./firebase-sample";
import { noImages } from "./no-images";

const migrationsFolder = fileURLToPath(new URL("../../../../packages/db/migrations", import.meta.url));
const ORIGIN = "http://localhost";
const WEBSITE = "http://website.localhost";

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
  websiteUrl: WEBSITE,
  images: noImages,
};
const worker = buildWorker(
  () => new Response("page"),
  () => deps,
);
const env = {
  HYPERDRIVE: { connectionString: "unused" },
  EMAIL: { send: () => Promise.resolve({ messageId: "unused" }) },
  IMAGES: noImages,
  DASHBOARD_URL: ORIGIN,
  WEBSITE_URL: WEBSITE,
  AUTH_SECRET: "unused",
  FIREBASE_SCRYPT_SIGNER_KEY: "unused",
  FIREBASE_SCRYPT_SALT_SEPARATOR: "unused",
  FIREBASE_SCRYPT_ROUNDS: "8",
  FIREBASE_SCRYPT_MEM_COST: "14",
};

type Send = { cookie?: string; origin?: string; body?: z.core.util.JSONType | undefined };

const call = async (method: string, path: string, { cookie = "", origin = ORIGIN, body }: Send = {}) => {
  const response = await worker(
    new Request(`${ORIGIN}/api/${path}`, {
      method,
      headers: { origin, cookie, "content-type": "application/json" },
      body: body === undefined ? null : JSON.stringify(body),
    }),
    env,
  );
  return { status: response.status, body: await response.json(), headers: response.headers };
};

const signIn = async (email: string) => {
  const answer = await call("POST", "session", { body: { email, password: PASSWORD } });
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

describe("the Pages of an Account", () => {
  it("are listed with the address that previews them, and no one else's", async () => {
    const answer = await call("GET", "pages", { cookie: ana });

    expect(answer.status).toBe(200);
    expect(answer.body).toStrictEqual({
      data: [{ id: anaPage, username: "AnaFixture", previewUrl: `${WEBSITE}/AnaFixture?preview` }],
      error: null,
    });
  });

  it("are not listed without a sign-in", async () => {
    const answer = await call("GET", "pages");

    expect(answer).toMatchObject({ status: 401, body: { data: null, error: { code: "NOT_SIGNED_IN" } } });
  });
});

const addLink = async (label: string) => {
  const answer = await call("POST", `pages/${anaPage}/links`, { cookie: ana, body: { label } });
  return z.object({ data: z.object({ id: z.string() }) }).parse(answer.body).data.id;
};

const linksOf = async (pageId: string, cookie: string) => {
  const answer = await call("GET", `pages/${pageId}/links`, { cookie });
  return z.object({ data: z.record(z.string(), z.json()).array() }).parse(answer.body).data;
};

const labels = async () => (await linksOf(anaPage, ana)).map((link) => link["label"]);

const NEW_LINK = {
  size: 4,
  type: "link",
  label: "",
  description: "",
  url: "",
  labelColor: "",
  descriptionColor: "",
  animation: "none",
  startsAt: null,
  endsAt: null,
  hidden: false,
};

describe("adding a Link", () => {
  beforeEach(async () => {
    await db.delete(schema.links);
  });

  it("puts a full-width blank Link at the top of the Page", async () => {
    await addLink("Fixture older");

    const answer = await call("POST", `pages/${anaPage}/links`, { cookie: ana, body: {} });

    expect(answer.status).toBe(201);
    expect(answer.body).toMatchObject({ data: { ...NEW_LINK, image: "/default/default.png" }, error: null });
    expect(await labels()).toStrictEqual(["", "Fixture older"]);
  });
});

describe("the Page of another Account", () => {
  const NOT_FOUND = { status: 404, body: { data: null, error: { code: "NOT_FOUND" } } };

  beforeEach(async () => {
    await db.delete(schema.links);
    await addLink("Fixture mine");
  });

  it.each([
    ["read", "GET", () => `pages/${anaPage}/links`, undefined],
    ["added to", "POST", () => `pages/${anaPage}/links`, { label: "Fixture theirs" }],
  ])("cannot be %s", async (_, method, path, body) => {
    const answer = await call(method, path(), { cookie: ben, body });

    expect(answer).toMatchObject(NOT_FOUND);
    expect(await labels()).toStrictEqual(["Fixture mine"]);
  });

  it("is not found by an address that is no Page ID", async () => {
    const answer = await call("GET", "pages/fixture/links", { cookie: ana });

    expect(answer).toMatchObject(NOT_FOUND);
  });
});

const CHANGED = {
  size: 22,
  type: "mallow",
  label: "Fixture drop",
  description: "Fixture words",
  url: "https://example.com/drop",
  labelColor: "#e91e63",
  descriptionColor: "#009688",
  animation: "heartbeat",
  startsAt: "2030-01-01T10:00:00.000Z",
  endsAt: "2030-01-02T10:00:00.000Z",
  hidden: true,
};

describe("changing a Link", () => {
  let id = "";
  const change = (body: z.core.util.JSONType) => call("PATCH", `pages/${anaPage}/links/${id}`, { cookie: ana, body });

  beforeEach(async () => {
    await db.delete(schema.links);
    id = await addLink("Fixture before");
  });

  it("sets its size, type, words, address, colours, animation, schedule and whether it is hidden", async () => {
    const answer = await change(CHANGED);

    expect(answer).toMatchObject({ status: 200, body: { data: { id, ...CHANGED }, error: null } });
    expect(await linksOf(anaPage, ana)).toMatchObject([CHANGED]);
  });

  it.each(["red", "rgb(12, 34, 56)", "#abc"])("takes the colour %s, as the current app does", async (colour) => {
    const answer = await change({ labelColor: colour, descriptionColor: colour });

    expect(answer).toMatchObject({ status: 200, body: { data: { labelColor: colour, descriptionColor: colour } } });
  });

  it("leaves alone what it does not name", async () => {
    await change(CHANGED);

    await change({ hidden: false, endsAt: null });

    expect(await linksOf(anaPage, ana)).toMatchObject([{ ...CHANGED, hidden: false, endsAt: null }]);
  });

  it.each([
    ["of another Page", () => `pages/${benPage}/links/${id}`],
    ["by an address that is no Link ID", () => `pages/${benPage}/links/fixture`],
  ])("does not reach a Link %s", async (_, path) => {
    const answer = await call("PATCH", path(), { cookie: ben, body: { label: "Fixture theirs" } });

    expect(answer).toMatchObject({ status: 404, body: { error: { code: "NOT_FOUND" } } });
    expect(await labels()).toStrictEqual(["Fixture before"]);
  });

  it("is refused to another Account", async () => {
    const answer = await call("PATCH", `pages/${anaPage}/links/${id}`, {
      cookie: ben,
      body: { label: "Fixture theirs" },
    });

    expect(answer.status).toBe(404);
    expect(await labels()).toStrictEqual(["Fixture before"]);
  });

  it.each([
    ["a script address", { url: "javascript:alert(1)" }],
    ["a script address in capitals", { url: " JavaScript:alert(1)" }],
    ["a data address", { url: "data:text/html,fixture" }],
    ["a relative address", { url: "/fixture-path" }],
    ["a colour that is more than a colour", { labelColor: "red;background:url(https://example.com/x)" }],
    ["an unknown size", { size: 7 }],
    ["an end before its start", { startsAt: "2030-01-02T00:00:00Z", endsAt: "2030-01-01T00:00:00Z" }],
  ])("refuses %s", async (_, body) => {
    const before = await linksOf(anaPage, ana);

    const answer = await change(body);

    expect(answer).toMatchObject({ status: 400, body: { data: null, error: { code: "VALIDATION_ERROR" } } });
    expect(await linksOf(anaPage, ana)).toStrictEqual(before);
  });

  it.each(["popup", "youtube", "featured"])("sets the %s type", async (type) => {
    const answer = await change({ type, url: "https://example.com/video" });

    expect(answer).toMatchObject({ status: 200, body: { data: { type }, error: null } });
    expect(await linksOf(anaPage, ana)).toMatchObject([{ type }]);
  });

  it("sets the flash animation", async () => {
    const answer = await change({ animation: "flash" });

    expect(answer).toMatchObject({ status: 200, body: { data: { animation: "flash" }, error: null } });
    expect(await linksOf(anaPage, ana)).toMatchObject([{ animation: "flash" }]);
  });

  it("can clear the address", async () => {
    await change({ url: "mailto:ada@example.com" });

    const answer = await change({ url: "" });

    expect(answer).toMatchObject({ status: 200, body: { data: { url: "" } } });
  });
});

describe("adding a Link with an unsafe address", () => {
  it("is refused", async () => {
    await db.delete(schema.links);

    const answer = await call("POST", `pages/${anaPage}/links`, {
      cookie: ana,
      body: { url: "javascript:alert(1)" },
    });

    expect(answer.status).toBe(400);
    expect(await labels()).toStrictEqual([]);
  });
});

describe("deleting a Link", () => {
  let id = "";

  beforeEach(async () => {
    await db.delete(schema.links);
    await addLink("Fixture kept");
    id = await addLink("Fixture gone");
  });

  it("removes that Link only", async () => {
    const answer = await call("DELETE", `pages/${anaPage}/links/${id}`, { cookie: ana });

    expect(answer).toMatchObject({ status: 200, body: { data: { ok: true }, error: null } });
    expect(await labels()).toStrictEqual(["Fixture kept"]);
  });

  it.each([
    ["through its Page", () => `pages/${anaPage}/links/${id}`],
    ["through their own Page", () => `pages/${benPage}/links/${id}`],
  ])("is refused to another Account %s", async (_, path) => {
    const answer = await call("DELETE", path(), { cookie: ben });

    expect(answer.status).toBe(404);
    expect(await labels()).toStrictEqual(["Fixture gone", "Fixture kept"]);
  });
});

describe("reordering Links", () => {
  let order: string[] = [];
  const reorder = (cookie: string, ids: string[], page = anaPage) =>
    call("PATCH", `pages/${page}/links`, { cookie, body: { order: ids } });

  beforeEach(async () => {
    await db.delete(schema.links);
    const third = await addLink("Fixture c");
    const second = await addLink("Fixture b");
    const first = await addLink("Fixture a");
    order = [third, first, second];
  });

  it("keeps the new order", async () => {
    const answer = await reorder(ana, order);

    expect(answer).toMatchObject({ status: 200, body: { error: null } });
    expect(await labels()).toStrictEqual(["Fixture c", "Fixture a", "Fixture b"]);
  });

  it.each([
    ["leaves one out", () => order.slice(1)],
    ["names one twice", () => [...order.slice(1), order[1] ?? ""]],
    ["names a Link the Page lacks", () => [...order.slice(1), "00000000-0000-4000-8000-000000000000"]],
  ])("refuses an order that %s", async (_, ids) => {
    const answer = await reorder(ana, ids());

    expect(answer).toMatchObject({ status: 409, body: { error: { code: "LINKS_CHANGED" } } });
    expect(await labels()).toStrictEqual(["Fixture a", "Fixture b", "Fixture c"]);
  });

  it("is refused to another Account", async () => {
    const answer = await reorder(ben, order);

    expect(answer.status).toBe(404);
    expect(await labels()).toStrictEqual(["Fixture a", "Fixture b", "Fixture c"]);
  });
});

describe("a request from another origin", () => {
  it("changes nothing, even with the creator's cookie", async () => {
    await db.delete(schema.links);

    const answer = await call("POST", `pages/${anaPage}/links`, {
      cookie: ana,
      origin: "http://elsewhere.localhost",
      body: {},
    });

    expect(answer).toMatchObject({ status: 403, body: { error: { code: "FOREIGN_ORIGIN" } } });
    expect(await labels()).toStrictEqual([]);
  });
});
