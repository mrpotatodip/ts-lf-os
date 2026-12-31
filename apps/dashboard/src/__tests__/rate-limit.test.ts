import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { schema } from "@repo/db";
import { hashPassword } from "better-auth/crypto";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { type AppDeps, buildWorker } from "#/app";

import { noImages } from "./no-images";

const migrationsFolder = fileURLToPath(new URL("../../../../packages/db/migrations", import.meta.url));
const ORIGIN = "http://localhost";
const PASSWORD = "made-up-password";

const client = new PGlite();
const db = drizzle(client, { schema, casing: "snake_case" });

const sent: string[] = [];

const deps: AppDeps = {
  db: (run) => run(db),
  auth: {
    url: ORIGIN,
    secret: "made-up-secret-of-thirty-two-bytes",
    firebaseScrypt: { signerKey: "", saltSeparator: "", rounds: 8, memCost: 14 },
    sendEmail: async (to) => {
      sent.push(to);
    },
  },
  websiteUrl: "unused",
  images: noImages,
};

// -----
// Each call builds its own Worker, as another isolate would: only the database
// is shared.
// -----
const call = async (method: string, path: string, body: Record<string, string>, ip: string) => {
  const worker = buildWorker(
    () => new Response("page"),
    () => deps,
  );
  const response = await worker(
    new Request(`${ORIGIN}/api/${path}`, {
      method,
      headers: { origin: ORIGIN, "content-type": "application/json", "cf-connecting-ip": ip },
      body: JSON.stringify(body),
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
    { waitUntil: () => {}, passThroughOnException: () => {}, props: {} },
  );
  return { status: response.status, body: await response.json() };
};

const askForReset = (email: string, ip = "192.0.2.1") => call("POST", "password-reset", { email }, ip);
const setPassword = (ip: string) => call("PATCH", "password-reset", { token: "made-up", password: PASSWORD }, ip);
const signUp = (ip: string) => call("POST", "sign-up", {}, ip);
const signIn = (email: string, ip: string) => call("POST", "session", { email, password: PASSWORD }, ip);

const statuses = async (times: number, send: (turn: number) => Promise<{ status: number }>) => {
  const answers: number[] = [];
  for (let turn = 0; turn < times; turn += 1) answers.push((await send(turn)).status);
  return answers;
};

const TOO_MANY = {
  status: 429,
  body: { data: null, error: { code: "TOO_MANY_TRIES", message: "Too many tries. Try again later." } },
};

const addAccount = async (email: string) => {
  await db.insert(schema.user).values({ id: email, name: email, email });
  const password = await hashPassword(PASSWORD);
  await db
    .insert(schema.account)
    .values({ id: email, userId: email, accountId: email, providerId: "credential", password });
};

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
  await addAccount("ana@example.com");
  await addAccount("new@example.com");
});

afterEach(() => {
  vi.useRealTimers();
});

afterAll(async () => {
  await client.close();
});

describe("reset emails to one address", () => {
  it.each(["ana@example.com", "nobody@example.com"])("stop after three in an hour, for %s", async (email) => {
    expect(await statuses(3, (turn) => askForReset(email, `198.51.100.${turn}`))).toStrictEqual([200, 200, 200]);

    expect(await askForReset(email, "198.51.100.9")).toStrictEqual(TOO_MANY);
    expect(sent.filter((to) => to === email).length).toBeLessThanOrEqual(3);
  });

  it("can be asked for again after the hour", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    await statuses(4, () => askForReset("later@example.com", "203.0.113.1"));
    vi.setSystemTime(Date.now() + 61 * 60 * 1000);

    expect((await askForReset("later@example.com", "203.0.113.1")).status).toBe(200);
  });
});

describe("requests from one address on the network", () => {
  it.each<[string, number, number, (turn: number, ip: string) => Promise<{ status: number }>]>([
    ["asking for reset emails", 10, 200, (turn, ip) => askForReset(`someone${turn}@example.com`, ip)],
    ["trying reset tokens", 10, 400, (_, ip) => setPassword(ip)],
    ["signing up", 20, 400, (_, ip) => signUp(ip)],
    ["signing in", 20, 401, (turn, ip) => signIn(`guess${turn}@example.com`, ip)],
  ])("%s are stopped after %i", async (kind, allowed, answer, send) => {
    const ip = `ip-of-${kind}`;

    expect(await statuses(allowed, (turn) => send(turn, ip))).toStrictEqual(
      Array.from({ length: allowed }, () => answer),
    );

    expect(await send(allowed, ip)).toStrictEqual(TOO_MANY);
    expect((await send(allowed + 1, "192.0.2.99")).status).toBe(answer);
  });
});

describe("an ended count", () => {
  it("is deleted when another count starts", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    await askForReset("ended@example.com", "203.0.113.50");
    vi.setSystemTime(Date.now() + 2 * 60 * 60 * 1000);

    await askForReset("fresh@example.com", "203.0.113.51");

    const kept = (await db.select().from(schema.rateLimits)).map(({ key }) => key);
    expect(kept.filter((key) => key.includes("ended@") || key.includes("203.0.113.50"))).toStrictEqual([]);
    expect(kept).toContain("reset-email:fresh@example.com");
  });
});

describe("activation emails sent by signing in", () => {
  it("stop after three in an hour, and sign-in answers the same", async () => {
    const answers = await statuses(5, (turn) => signIn("new@example.com", `198.51.100.${turn}`));

    expect(answers).toStrictEqual([403, 403, 403, 403, 403]);
    expect(sent.filter((to) => to === "new@example.com")).toHaveLength(3);
  });
});
