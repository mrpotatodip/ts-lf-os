import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { schema, user } from "@repo/db";
import { importAccounts } from "@repo/move";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { type AppDeps, buildWorker } from "#/app";
import { authOn } from "#/lib/auth";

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

const call = async (method: string, body?: Record<string, string>, headers: Record<string, string> = {}) => {
  const response = await worker(
    new Request(`${ORIGIN}/api/session`, {
      method,
      headers: { origin: ORIGIN, "content-type": "application/json", ...headers },
      body: body ? JSON.stringify(body) : null,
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
  const cookie = response.headers
    .getSetCookie()
    .map((line) => line.split(";")[0])
    .join("; ");
  return { status: response.status, body: await response.json(), cookie, headers: response.headers };
};

const signIn = (email: string, password: string) => call("POST", { email, password });

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
  const creator = { ...HASHED, emailVerified: true };
  await importAccounts(
    db,
    JSON.stringify({
      users: [
        { ...creator, localId: "uid-ana", email: "Ana@Example.com" },
        { ...creator, localId: "uid-ben", email: "ben@example.com", emailVerified: false },
      ],
    }),
  );
});

afterAll(async () => {
  await client.close();
});

describe("sign-in", () => {
  it("lets a moved Account in with its old password", async () => {
    const answer = await signIn("Ana@Example.com", PASSWORD);

    expect(answer.status).toBe(201);
    expect(answer.body).toStrictEqual({ data: { email: "ana@example.com" }, error: null });
    expect(answer.headers.get("set-cookie")).toMatch(/HttpOnly/u);
  });

  it.each([
    ["a wrong password", "ana@example.com", "user1passwore"],
    ["an email with no Account", "nobody@example.com", PASSWORD],
  ])("refuses %s", async (_, email, password) => {
    const answer = await signIn(email, password);

    expect(answer).toMatchObject({ status: 401, cookie: "" });
    expect(answer.body).toStrictEqual({
      data: null,
      error: { code: "INVALID_EMAIL_OR_PASSWORD", message: "Invalid email or password" },
    });
  });

  it("refuses an unverified email, even with the right password", async () => {
    const answer = await signIn("ben@example.com", PASSWORD);

    expect(answer).toMatchObject({ status: 403, cookie: "" });
    expect(answer.body).toStrictEqual({
      data: null,
      error: { code: "EMAIL_NOT_VERIFIED", message: "Email not verified" },
    });
  });

  it("asks for both an email and a password", async () => {
    const answer = await call("POST", { email: "ana@example.com" });

    expect(answer).toMatchObject({ status: 400, body: { data: null, error: { code: "VALIDATION_ERROR" } } });
  });
});

describe("a session", () => {
  const SIGNED_OUT = { data: null, error: { code: "NOT_SIGNED_IN", message: "You are not signed in" } };

  it("says who is signed in", async () => {
    const { cookie } = await signIn("ana@example.com", PASSWORD);

    const answer = await call("GET", undefined, { cookie });

    expect(answer).toMatchObject({ status: 200, body: { data: { email: "ana@example.com" }, error: null } });
  });

  it("answers 401 without a sign-in", async () => {
    const answer = await call("GET");

    expect(answer).toMatchObject({ status: 401, body: SIGNED_OUT });
  });

  it("ends at sign-out, and the old cookie no longer works", async () => {
    const { cookie } = await signIn("ana@example.com", PASSWORD);

    const answer = await call("DELETE", undefined, { cookie });

    expect(answer).toMatchObject({ status: 200, body: { data: { ok: true }, error: null } });
    expect(answer.headers.get("set-cookie")).toMatch(/Max-Age=0/u);
    expect(await call("GET", undefined, { cookie })).toMatchObject({ status: 401, body: SIGNED_OUT });
  });

  it("is not ended by a request from another origin", async () => {
    const { cookie } = await signIn("ana@example.com", PASSWORD);

    const answer = await call("DELETE", undefined, { cookie, origin: "http://elsewhere.localhost" });

    expect(answer.status).toBe(403);
    expect((await call("GET", undefined, { cookie })).status).toBe(200);
  });
});

describe("Pro", () => {
  const post = (path: string, body: Record<string, string | boolean>, cookie = "") =>
    authOn(db, deps.auth).handler(
      new Request(`${ORIGIN}/api/auth/${path}`, {
        method: "POST",
        headers: { origin: ORIGIN, "content-type": "application/json", cookie },
        body: JSON.stringify(body),
      }),
    );
  const proOf = (email: string) =>
    db
      .select({ isPro: user.isPro, proVia: user.proVia, isAdmin: user.isAdmin })
      .from(user)
      .where(eq(user.email, email));

  it.each<[string, Record<string, string | boolean>]>([
    ["isPro", { isPro: true }],
    ["proVia", { proVia: "sponsor" }],
    ["isAdmin", { isAdmin: true }],
  ])("is not set by a signed-in Account sending %s", async (_, change) => {
    const { cookie } = await signIn("ana@example.com", PASSWORD);

    const answer = await post("update-user", { name: "Ana", ...change }, cookie);

    expect(answer.status).toBe(400);
    expect(await proOf("ana@example.com")).toStrictEqual([{ isPro: false, proVia: "default", isAdmin: false }]);
  });

  it("is not set by a sign-up", async () => {
    const account = { email: "gus@example.com", password: "made-up-password", name: "Gus" };

    const answer = await post("sign-up/email", { ...account, isPro: true });

    expect(answer.status).toBe(400);
    expect(await proOf("gus@example.com")).toStrictEqual([]);
  });
});
