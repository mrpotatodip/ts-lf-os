import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { type OnDb, schema } from "@repo/db";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildWorker } from "#/app";

import { noImages } from "./no-images";

const migrationsFolder = fileURLToPath(new URL("../../../../packages/db/migrations", import.meta.url));
const env = {
  HYPERDRIVE: { connectionString: "unused" },
  EMAIL: { send: () => Promise.resolve({ messageId: "unused" }) },
  IMAGES: noImages,
  DASHBOARD_URL: "unused",
  WEBSITE_URL: "unused",
  AUTH_SECRET: "unused",
  FIREBASE_SCRYPT_SIGNER_KEY: "unused",
  FIREBASE_SCRYPT_SALT_SEPARATOR: "unused",
  FIREBASE_SCRYPT_ROUNDS: "8",
  FIREBASE_SCRYPT_MEM_COST: "14",
};
const auth = {
  url: "http://localhost",
  secret: "unused",
  firebaseScrypt: { signerKey: "unused", saltSeparator: "unused", rounds: 8, memCost: 14 },
  sendEmail: () => Promise.resolve(),
};
const page = () => new Response("page");

const client = new PGlite();
const db = drizzle(client, { schema, casing: "snake_case" });

const get = (onDb: OnDb, url: string) =>
  buildWorker(page, () => ({ db: onDb, auth, websiteUrl: "unused", images: noImages }))(
    new Request(`http://localhost${url}`),
    env,
  );

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
});

afterAll(async () => {
  await client.close();
});

describe("GET /api/health", () => {
  it("answers ok after reading the database", async () => {
    const response = await get((run) => run(db), "/api/health");

    expect(response.status).toBe(200);
    expect(await response.text()).toBe('{"data":{"database":"ok"},"error":null}');
  });

  it("answers 503 without the cause when the database cannot be read", async () => {
    const response = await get(() => Promise.reject(new Error("password authentication failed")), "/api/health");

    expect(response.status).toBe(503);
    expect(await response.text()).toBe(
      '{"data":null,"error":{"code":"DATABASE_UNAVAILABLE","message":"The database cannot be read"}}',
    );
  });

  it("leaves other addresses to the pages", async () => {
    const response = await get((run) => run(db), "/someone");

    expect(await response.text()).toBe("page");
  });

  it("answers an unknown API address in the envelope", async () => {
    const response = await get((run) => run(db), "/api/nothing");

    expect(response.status).toBe(404);
    expect(await response.text()).toBe('{"data":null,"error":{"code":"NOT_FOUND","message":"Not found"}}');
  });
});
