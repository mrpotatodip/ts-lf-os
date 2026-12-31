import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { schema, user } from "@repo/db";
import { importAccounts } from "@repo/move";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import { type AppDeps, buildWorker } from "#/app";

import { noImages } from "./no-images";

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

const deps: AppDeps = {
  db: (run) => run(db),
  auth: {
    url: ORIGIN,
    secret: "made-up-secret-of-thirty-two-bytes",
    firebaseScrypt: SAMPLE,
    sendEmail: () => Promise.resolve(),
  },
  websiteUrl: "unused",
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
      headers: { origin, "content-type": "application/json", cookie },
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

const signIn = async (email: string) =>
  (await call("POST", "session", "", JSON.stringify({ email, password: PASSWORD }))).cookies;

let admin = "";
let creator = "";

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
  const account = { ...HASHED, emailVerified: true };
  await importAccounts(
    db,
    JSON.stringify({
      users: [
        { ...account, localId: "uid-ada", email: "ada@example.com" },
        { ...account, localId: "uid-cal", email: "cal@example.com" },
      ],
    }),
  );
  await db.update(user).set({ isAdmin: true }).where(eq(user.id, "uid-ada"));
  await db.insert(schema.pages).values([
    { accountId: "uid-cal", username: "CalFixture", displayName: "Cal" },
    { accountId: "uid-cal", username: "CalSecond", displayName: "Cal too" },
  ]);
  admin = await signIn("ada@example.com");
  creator = await signIn("cal@example.com");
});

afterAll(async () => {
  await client.close();
});

describe("the admin screen", () => {
  it("opens for an Admin", async () => {
    const answer = await call("GET", "admin", admin);

    expect(answer).toMatchObject({ status: 200, body: { data: { ok: true }, error: null } });
  });

  it("is refused to an Account that is not an Admin", async () => {
    const answer = await call("GET", "admin", creator);

    expect(answer).toMatchObject({ status: 403, body: { data: null, error: { code: "NOT_ADMIN" } } });
  });

  it("is refused without a sign-in", async () => {
    const answer = await call("GET", "admin");

    expect(answer).toMatchObject({ status: 401, body: { data: null, error: { code: "NOT_SIGNED_IN" } } });
  });
});

const search = (cookie: string, username: string) => call("GET", `admin/accounts?username=${username}`, cookie);

describe("an Admin searching Accounts", () => {
  it("finds the Account that owns a Page, whatever the capitals", async () => {
    const answer = await search(admin, "calsecond");

    expect(answer.body).toStrictEqual({
      data: [{ id: "uid-cal", username: "CalSecond", isPro: false, proVia: "default" }],
      error: null,
    });
  });

  it("finds nothing for an unknown Username", async () => {
    const answer = await search(admin, "nobody");

    expect(answer.body).toStrictEqual({ data: [], error: null });
  });
});

const changeAccount = (cookie: string, id: string, change: Record<string, string | boolean>, origin?: string) =>
  call("PATCH", `admin/accounts/${id}`, cookie, JSON.stringify(change), origin);

describe("an Admin changing Pro", () => {
  it("stores Pro and its reason for every Page of the Account", async () => {
    await changeAccount(admin, "uid-cal", { isPro: true });
    const answer = await changeAccount(admin, "uid-cal", { proVia: "sponsor" });

    expect(answer.body).toStrictEqual({ data: { id: "uid-cal", isPro: true, proVia: "sponsor" }, error: null });
    expect((await search(admin, "CalFixture")).body).toStrictEqual({
      data: [{ id: "uid-cal", username: "CalFixture", isPro: true, proVia: "sponsor" }],
      error: null,
    });
  });

  it("turns Pro off and keeps the reason", async () => {
    const answer = await changeAccount(admin, "uid-cal", { isPro: false });

    expect(answer.body).toStrictEqual({ data: { id: "uid-cal", isPro: false, proVia: "sponsor" }, error: null });
  });

  it.each<[string, Record<string, string | boolean>]>([
    ["an unknown reason", { proVia: "friend" }],
    ["the reason default", { proVia: "default" }],
    ["no change", {}],
  ])("refuses %s", async (_, change) => {
    const answer = await changeAccount(admin, "uid-cal", change);

    expect(answer).toMatchObject({ status: 400, body: { error: { code: "VALIDATION_ERROR" } } });
  });

  it("answers 404 for an unknown Account", async () => {
    const answer = await changeAccount(admin, "uid-nobody", { isPro: true });

    expect(answer).toMatchObject({ status: 404, body: { error: { code: "ACCOUNT_NOT_FOUND" } } });
  });
});

const InviteCodeSchema = z.object({ data: z.object({ code: z.string() }) });

const createCode = (cookie: string, accountId: string, origin?: string) =>
  call("POST", "admin/invite-codes", cookie, JSON.stringify({ accountId }), origin);

describe("an Admin creating Invite codes", () => {
  it("gets a new unspent code hosted by the chosen Account", async () => {
    const first = await createCode(admin, "uid-cal");
    const second = await createCode(admin, "uid-cal");

    expect(first).toMatchObject({ status: 201, body: { data: { code: expect.stringMatching(/^[0-9A-Z]{7}$/u) } } });
    const stored = await db.select().from(schema.inviteCodes);
    expect(stored).toStrictEqual(
      [first, second].map((answer) => ({
        code: InviteCodeSchema.parse(answer.body).data.code,
        hostAccountId: "uid-cal",
        createdAt: expect.any(Date),
        spentAt: null,
        spentByAccountId: null,
      })),
    );
  });

  it("answers 404 for an unknown host Account", async () => {
    const answer = await createCode(admin, "uid-nobody");

    expect(answer).toMatchObject({ status: 404, body: { error: { code: "ACCOUNT_NOT_FOUND" } } });
  });

  it("asks for a host Account", async () => {
    const answer = await call("POST", "admin/invite-codes", admin, "{}");

    expect(answer).toMatchObject({ status: 400, body: { error: { code: "VALIDATION_ERROR" } } });
  });
});

describe("every admin address", () => {
  it.each([
    ["GET", "admin/accounts?username=CalFixture", undefined],
    ["PATCH", "admin/accounts/uid-cal", '{"isPro":true}'],
    ["POST", "admin/invite-codes", '{"accountId":"uid-cal"}'],
  ])("refuses %s %s from a non-Admin and from nobody", async (method, path, body) => {
    const before = await db.select().from(schema.inviteCodes);

    const signedIn = await call(method, path, creator, body);
    const signedOut = await call(method, path, "", body);

    expect(signedIn).toMatchObject({ status: 403, body: { data: null, error: { code: "NOT_ADMIN" } } });
    expect(signedOut).toMatchObject({ status: 401, body: { data: null, error: { code: "NOT_SIGNED_IN" } } });
    expect(await db.select().from(schema.inviteCodes)).toStrictEqual(before);
    expect((await search(admin, "CalFixture")).body).toMatchObject({ data: [{ isPro: false }] });
  });

  it("refuses a change sent from another origin", async () => {
    const elsewhere = "http://elsewhere.localhost";

    const change = await changeAccount(admin, "uid-cal", { isPro: true }, elsewhere);
    const code = await createCode(admin, "uid-cal", elsewhere);

    expect(change.status).toBe(403);
    expect(code.status).toBe(403);
    expect((await search(admin, "CalFixture")).body).toMatchObject({ data: [{ isPro: false }] });
  });
});
