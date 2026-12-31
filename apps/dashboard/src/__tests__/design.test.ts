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

const stored = new Map<string, string>();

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
    put: async (key, _, options) => {
      stored.set(key, options.httpMetadata.contentType);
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
  ana = await signIn("ana@example.com");
  ben = await signIn("ben@example.com");
});

afterAll(async () => {
  await client.close();
});

const BLANK = {
  displayName: "Fixture",
  about: "",
  tags: "",
  theme: "light",
  screen: "live",
  backgroundColor: "",
  backgroundImage: "",
  mallowUsername: "",
  mallowWallet: "",
  dripUsername: "",
  dripWallet: "",
  metaTitle: "",
  metaDescription: "",
  googleAnalyticsId: "",
  fonts: {},
  logoImage: "",
  faviconImage: "",
};

beforeEach(async () => {
  stored.clear();
  await db.update(schema.pages).set(BLANK);
});

const read = (pageId: string, cookie = ana) => call("GET", `pages/${pageId}/design`, { cookie });
const change = (body: z.core.util.JSONType, send: Send = { cookie: ana }) =>
  call("PATCH", `pages/${anaPage}/design`, { ...send, body: JSON.stringify(body) });

describe("the design of a Page", () => {
  it("has its display name, about text and tags changed and read back", async () => {
    const changed = { displayName: "Fixture Name", about: "Fixture about\nsecond line", tags: "art, music" };

    const answer = await change(changed);

    expect(answer).toMatchObject({ status: 200, body: { data: changed, error: null } });
    expect((await read(anaPage)).body).toMatchObject({ data: changed });
  });
});

const setPro = (isPro: boolean) =>
  db.update(schema.user).set({ isPro }).where(eq(schema.user.email, "ana@example.com"));

const CREATORS = {
  mallowUsername: "fixture_mallow",
  mallowWallet: "FixtureMallowWallet",
  dripUsername: "fixture_drip",
  dripWallet: "FixtureDripWallet",
};

describe("the Mallow and Drip names of a Page", () => {
  it("are changed by a Pro creator", async () => {
    await setPro(true);

    const answer = await change(CREATORS);

    expect(answer).toMatchObject({ status: 200, body: { data: { ...CREATORS, isPro: true } } });
  });

  it.each(Object.entries(CREATORS))("refuse a new %s from a creator without Pro", async (field, value) => {
    await setPro(false);

    const answer = await change({ [field]: value });

    expect(answer).toMatchObject({ status: 403, body: { data: null, error: { code: "PRO_ONLY" } } });
    expect((await read(anaPage)).body).toMatchObject({ data: { [field]: "", isPro: false } });
  });
});

describe("the look of a Page", () => {
  it.each([
    { theme: "dark" },
    { screen: "preview" },
    { backgroundColor: "#e91e63" },
    { backgroundColor: "rebeccapurple" },
  ])("is changed to %o", async (look) => {
    const answer = await change(look);

    expect(answer).toMatchObject({ status: 200, body: { data: look } });
  });
});

describe("a change the editor cannot produce", () => {
  it.each([
    ["an unknown theme", { theme: "blue" }],
    ["an unknown screen", { screen: "huge" }],
    ["a colour that adds a style rule", { backgroundColor: "red;position:fixed" }],
    ["a background address", { backgroundImage: "https://example.com/other.png" }],
    ["a logo", { logoImage: "/default/default-logo.png" }],
    ["another owner", { accountId: "uid-ben" }],
    ["another Username", { username: "admin" }],
    ["an empty display name", { displayName: "  " }],
    ["a display name of two lines", { displayName: "Fixture\nName" }],
    ["a display name that is too long", { displayName: "a".repeat(101) }],
    ["an about text that is too long", { about: "a".repeat(5001) }],
    ["an about text with a control character", { about: "Fixture\u0000" }],
    ["tags that are too long", { tags: "a".repeat(501) }],
    ["a Mallow name that is too long", { mallowUsername: "a".repeat(101) }],
    ["a value that is not text", { about: 1 }],
    ["nothing", {}],
  ])("is refused: %s", async (_, body) => {
    const before = (await read(anaPage)).body;

    const answer = await change(body);

    expect(answer).toMatchObject({ status: 400, body: { data: null, error: { code: "VALIDATION_ERROR" } } });
    expect((await read(anaPage)).body).toStrictEqual(before);
  });
});

describe("the design of another Account's Page", () => {
  const NOT_FOUND = { status: 404, body: { data: null, error: { code: "NOT_FOUND" } } };

  it("cannot be read", async () => {
    expect(await read(anaPage, ben)).toMatchObject(NOT_FOUND);
  });

  it("cannot be changed", async () => {
    const answer = await change({ displayName: "Fixture theirs" }, { cookie: ben });

    expect(answer).toMatchObject(NOT_FOUND);
    expect((await read(anaPage)).body).toMatchObject({ data: { displayName: "Fixture" } });
  });

  it.each([
    ["without a sign-in", {}, 401, "NOT_SIGNED_IN"],
    ["from another site", { origin: "https://example.com" }, 403, "FOREIGN_ORIGIN"],
  ])("cannot be changed %s", async (_, send, status, code) => {
    const answer = await change({ displayName: "Fixture theirs" }, send);

    expect(answer).toMatchObject({ status, body: { error: { code } } });
    expect((await read(anaPage)).body).toMatchObject({ data: { displayName: "Fixture" } });
  });
});

const DETAILS = { metaTitle: "Fixture Studio", metaDescription: "Made-up maps" };

describe("the page title and description", () => {
  it("are changed by a Pro creator and read back", async () => {
    await setPro(true);

    const answer = await change(DETAILS);

    expect(answer).toMatchObject({ status: 200, body: { data: DETAILS, error: null } });
    expect((await read(anaPage)).body).toMatchObject({ data: DETAILS });
  });

  it.each(Object.entries(DETAILS))("refuse a new %s from a creator without Pro", async (field, value) => {
    await setPro(false);

    const answer = await change({ [field]: value });

    expect(answer).toMatchObject({ status: 403, body: { data: null, error: { code: "PRO_ONLY" } } });
    expect((await read(anaPage)).body).toMatchObject({ data: { [field]: "" } });
  });
});

describe("the Google Analytics ID of a Page", () => {
  it.each(["G-FIXTURE123", ""])("is changed to %j by a Pro creator", async (googleAnalyticsId) => {
    await setPro(true);

    const answer = await change({ googleAnalyticsId });

    expect(answer).toMatchObject({ status: 200, body: { data: { googleAnalyticsId } } });
  });

  it.each(["g-fixture", "UA-123-1", 'G-1");alert(1);("'])("is refused as %j", async (googleAnalyticsId) => {
    await setPro(true);

    const answer = await change({ googleAnalyticsId });

    expect(answer).toMatchObject({ status: 400, body: { error: { code: "VALIDATION_ERROR" } } });
    expect((await read(anaPage)).body).toMatchObject({ data: { googleAnalyticsId: "" } });
  });

  it("is refused from a creator without Pro", async () => {
    await setPro(false);

    const answer = await change({ googleAnalyticsId: "G-FIXTURE123" });

    expect(answer).toMatchObject({ status: 403, body: { error: { code: "PRO_ONLY" } } });
    expect((await read(anaPage)).body).toMatchObject({ data: { googleAnalyticsId: "" } });
  });
});

const SERIF = { family: "font-Profile_Playfair", weight: "font-bold", style: "italic" };
const MONO = { family: "font-Profile_SpaceMono", weight: "", style: "" };
const APP_FONT = { family: "", weight: "", style: "" };

describe("the fonts of a Page", () => {
  it("are changed one part of the Page at a time by a Pro creator", async () => {
    await setPro(true);

    await change({ fonts: { name: SERIF } });
    const answer = await change({ fonts: { link: MONO } });

    const fonts = { name: SERIF, about: APP_FONT, link: MONO };
    expect(answer).toMatchObject({ status: 200, body: { data: { fonts } } });
    expect((await read(anaPage)).body).toMatchObject({ data: { fonts } });
  });

  it.each([
    ["an unknown family", { name: { ...SERIF, family: "font-comic" } }],
    ["a class that is no weight", { name: { ...SERIF, weight: "fixed inset-0" } }],
    ["an unknown part of the Page", { footer: SERIF }],
  ])("are refused with %s", async (_, fonts) => {
    await setPro(true);

    const answer = await change({ fonts });

    expect(answer).toMatchObject({ status: 400, body: { error: { code: "VALIDATION_ERROR" } } });
    expect((await read(anaPage)).body).toMatchObject({ data: { fonts: { name: APP_FONT } } });
  });

  it("are refused from a creator without Pro", async () => {
    await setPro(false);

    const answer = await change({ fonts: { name: SERIF } });

    expect(answer).toMatchObject({ status: 403, body: { error: { code: "PRO_ONLY" } } });
    expect((await read(anaPage)).body).toMatchObject({ data: { fonts: { name: APP_FONT } } });
  });
});

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const picture = (header: number[] = PNG) => new Uint8Array([...header, 0, 0, 0, 0]);

const putBackground = (body: Uint8Array<ArrayBuffer>, cookie = ana) =>
  call("PUT", `pages/${anaPage}/background`, { cookie, body });
const dropBackground = (cookie = ana) => call("DELETE", `pages/${anaPage}/background`, { cookie });

const backgroundOf = async () =>
  z.object({ data: z.object({ backgroundImage: z.string() }) }).parse((await read(anaPage)).body).data.backgroundImage;

const keys = () => [...stored.keys()].map((key) => `/-/images/${key}`);

describe("the background image of a Page", () => {
  it("is stored under the Page", async () => {
    const answer = await putBackground(picture());

    expect(answer.status).toBe(200);
    expect(await backgroundOf()).toMatch(new RegExp(`^/-/images/pages/${anaPage}/background-[\\w-]+\\.png$`));
    expect(keys()).toStrictEqual([await backgroundOf()]);
  });

  it("is replaced, and the file it replaces is deleted", async () => {
    await putBackground(picture());
    const first = await backgroundOf();

    await putBackground(picture());

    expect(await backgroundOf()).not.toBe(first);
    expect(keys()).toStrictEqual([await backgroundOf()]);
  });

  it("is removed, with its file", async () => {
    await putBackground(picture());

    const answer = await dropBackground();

    expect(answer.status).toBe(200);
    expect(await backgroundOf()).toBe("");
    expect(keys()).toStrictEqual([]);
  });

  it("is not set from a file that is no image", async () => {
    const answer = await putBackground(picture([0x3c, 0x73, 0x76, 0x67]));

    expect(answer).toMatchObject({ status: 415, body: { error: { code: "UNSUPPORTED_IMAGE" } } });
    expect(keys()).toStrictEqual([]);
  });

  it("is not set from a file of 2.1 MB", async () => {
    const answer = await putBackground(new Uint8Array(2_202_010));

    expect(answer).toMatchObject({ status: 413, body: { error: { code: "IMAGE_TOO_LARGE" } } });
  });

  it("is not set or removed by another Account", async () => {
    await putBackground(picture());
    const mine = await backgroundOf();

    expect((await putBackground(picture(), ben)).status).toBe(404);
    expect((await dropBackground(ben)).status).toBe(404);
    expect(await backgroundOf()).toBe(mine);
    expect(keys()).toStrictEqual([mine]);
  });
});

const putBrand = (slot: string, body = picture(), cookie = ana) =>
  call("PUT", `pages/${anaPage}/brand/${slot}`, { cookie, body });
const dropBrand = (slot: string, cookie = ana) => call("DELETE", `pages/${anaPage}/brand/${slot}`, { cookie });

const brandAnswer = z.object({ data: z.object({ logoImage: z.string(), faviconImage: z.string() }) });
const brandOf = async (slot: "logo" | "favicon") => {
  const { data } = brandAnswer.parse((await read(anaPage)).body);
  return slot === "logo" ? data.logoImage : data.faviconImage;
};

const PRO_REFUSAL = { status: 403, body: { data: null, error: { code: "PRO_ONLY" } } };

describe.each(["logo", "favicon"] as const)("the %s of a Page", (slot) => {
  it("is stored under the Page, replaced and removed with its files by a Pro creator", async () => {
    await setPro(true);
    await putBrand(slot);
    const first = await brandOf(slot);

    await putBrand(slot);
    const second = await brandOf(slot);

    expect(second).toMatch(new RegExp(`^/-/images/pages/${anaPage}/${slot}-[\\w-]+\\.png$`));
    expect(second).not.toBe(first);
    expect(keys()).toStrictEqual([second]);
    expect((await dropBrand(slot)).status).toBe(200);
    expect(await brandOf(slot)).toBe("");
    expect(keys()).toStrictEqual([]);
  });

  it("is neither set nor removed by a creator without Pro", async () => {
    await setPro(true);
    await putBrand(slot);
    const kept = await brandOf(slot);
    await setPro(false);

    expect(await putBrand(slot)).toMatchObject(PRO_REFUSAL);
    expect(await dropBrand(slot)).toMatchObject(PRO_REFUSAL);
    expect(await brandOf(slot)).toBe(kept);
    expect(keys()).toStrictEqual([kept]);
  });

  it("is not set or removed by another Account", async () => {
    await setPro(true);
    await putBrand(slot);
    const mine = await brandOf(slot);

    expect((await putBrand(slot, picture(), ben)).status).toBe(404);
    expect((await dropBrand(slot, ben)).status).toBe(404);
    expect(keys()).toStrictEqual([mine]);
  });
});
