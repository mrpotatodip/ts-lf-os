import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { schema, user } from "@repo/db";
import { importAccounts } from "@repo/move";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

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
const OLD_PASSWORD = "user1password";
const HASHED = {
  salt: "42xEC+ixf3L2lw==",
  passwordHash: "lSrfV15cpx95/sZS2W9c9Kp6i/LVgQNDNC/qzrCnh1SAyZvqmZqAjTdn3aoItz+VHjoZilo78198JAdRuid5lQ==",
};
const NEW_PASSWORD = "made-up-new-password";

const sent: { to: string; subject: string; text: string }[] = [];
let isMailStuck = false;

const deps: AppDeps = {
  db: (run) => run(db),
  auth: {
    url: ORIGIN,
    secret: "made-up-secret-of-thirty-two-bytes",
    firebaseScrypt: SAMPLE,
    sendEmail: (to, subject, text) => {
      sent.push({ to, subject, text });
      return isMailStuck ? new Promise<void>(() => {}) : Promise.resolve();
    },
  },
  websiteUrl: "unused",
  images: noImages,
};
const worker = buildWorker(
  () => new Response("page"),
  () => deps,
);

const context = {
  waitUntil: (task: Promise<void>) => void task,
  passThroughOnException: () => {},
  props: {},
};

const call = async (method: string, path: string, body?: Record<string, string>, headers = {}) => {
  const response = await worker(
    new Request(`${ORIGIN}/api/${path}`, {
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
    context,
  );
  const cookie = response.headers
    .getSetCookie()
    .map((line) => line.split(";")[0])
    .join("; ");
  return { status: response.status, body: await response.json(), cookie };
};

const askForReset = (email: string) => call("POST", "password-reset", { email });
const setPassword = (token: string, password: string) => call("PATCH", "password-reset", { token, password });
const signIn = (email: string, password: string) => call("POST", "session", { email, password });
const mailedTo = (email: string) => sent.filter((mail) => mail.to === email);

const tokenMailedTo = (email: string) => {
  const address = mailedTo(email)
    .at(-1)
    ?.text.match(/http:\/\/localhost\/verify-reset-password\?token=\S+/u)?.[0];
  return new URL(address ?? ORIGIN).searchParams.get("token") ?? "";
};

const OK = { status: 200, body: { data: { ok: true }, error: null } };
const ASKED = { status: 201, body: { data: { ok: true }, error: null } };
const CANNOT_RESET = {
  status: 400,
  body: { data: null, error: { code: "CANNOT_RESET", message: "Cannot reset password." } },
};

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
  const creator = { ...HASHED, emailVerified: true };
  const emails = ["ana", "ben", "cal", "dee", "eve"].map((name) => `${name}@example.com`);
  await importAccounts(
    db,
    JSON.stringify({ users: emails.map((email) => ({ ...creator, localId: `uid-${email}`, email })) }),
  );
  await db.insert(user).values({ id: "bare", name: "bare", email: "bare@example.com", emailVerified: true });
});

afterEach(() => {
  isMailStuck = false;
  vi.useRealTimers();
});

afterAll(async () => {
  await client.close();
});

describe("a password reset", () => {
  it("lets a moved Account set a new password from the emailed link", async () => {
    expect(await askForReset("Ana@Example.com")).toMatchObject(ASKED);

    expect(await setPassword(tokenMailedTo("ana@example.com"), NEW_PASSWORD)).toMatchObject(OK);

    expect((await signIn("ana@example.com", NEW_PASSWORD)).status).toBe(201);
    expect((await signIn("ana@example.com", OLD_PASSWORD)).status).toBe(401);
  });

  it("gives an Account without a password its first one", async () => {
    await askForReset("bare@example.com");

    await setPassword(tokenMailedTo("bare@example.com"), NEW_PASSWORD);

    expect((await signIn("bare@example.com", NEW_PASSWORD)).status).toBe(201);
  });

  it("works only once", async () => {
    await askForReset("ben@example.com");
    const token = tokenMailedTo("ben@example.com");
    await setPassword(token, NEW_PASSWORD);

    expect(await setPassword(token, "another-made-up-password")).toMatchObject(CANNOT_RESET);
    expect((await signIn("ben@example.com", NEW_PASSWORD)).status).toBe(201);
  });

  it("expires after one hour", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    await askForReset("cal@example.com");
    vi.setSystemTime(Date.now() + 61 * 60 * 1000);

    expect(await setPassword(tokenMailedTo("cal@example.com"), NEW_PASSWORD)).toMatchObject(CANNOT_RESET);
    expect((await signIn("cal@example.com", OLD_PASSWORD)).status).toBe(201);
  });

  it("signs out every session of the Account", async () => {
    const { cookie } = await signIn("dee@example.com", OLD_PASSWORD);
    await askForReset("dee@example.com");

    await setPassword(tokenMailedTo("dee@example.com"), NEW_PASSWORD);

    expect((await call("GET", "session", undefined, { cookie })).status).toBe(401);
  });

  it("refuses a short password and keeps the link", async () => {
    await askForReset("eve@example.com");
    const token = tokenMailedTo("eve@example.com");

    expect(await setPassword(token, "seven77")).toMatchObject({
      status: 400,
      body: { error: { code: "VALIDATION_ERROR", message: "Use a password of 8 to 128 characters" } },
    });
    expect(await setPassword(token, NEW_PASSWORD)).toMatchObject(OK);
  });
});

describe("asking for a reset", () => {
  it("answers an unknown email the same as a known one, and sends nothing", async () => {
    const known = await askForReset("ana@example.com");
    const unknown = await askForReset("nobody@example.com");

    expect(unknown).toStrictEqual(known);
    expect(mailedTo("nobody@example.com")).toStrictEqual([]);
  });

  it("answers without waiting for the email to be sent", async () => {
    isMailStuck = true;

    expect(await askForReset("ben@example.com")).toMatchObject(ASKED);
  }, 5000);

  it("from another origin is refused", async () => {
    const answer = await call(
      "POST",
      "password-reset",
      { email: "eve@example.com" },
      { origin: "http://elsewhere.localhost" },
    );

    expect(answer.status).toBe(403);
  });
});
