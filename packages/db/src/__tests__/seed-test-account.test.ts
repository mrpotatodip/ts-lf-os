import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import * as schema from "../schema/index.ts";
import { seedTestAccount } from "../seed-test-account.ts";

const client = new PGlite();
const db = drizzle(client, { schema, casing: "snake_case" });

beforeAll(async () => {
  await migrate(db, { migrationsFolder: fileURLToPath(new URL("../../migrations", import.meta.url)) });
});

afterAll(async () => {
  await client.close();
});

describe("the local test Account", () => {
  it("is verified, Pro and Admin with one Page, however often it is seeded", async () => {
    await seedTestAccount(db, "made-up-hash");
    await db.update(schema.user).set({ isPro: false });
    await seedTestAccount(db, "made-up-hash");

    expect(await db.select().from(schema.user)).toMatchObject([{ emailVerified: true, isPro: true, isAdmin: true }]);
    expect(await db.select().from(schema.pages)).toMatchObject([{ username: "localadmin" }]);
    expect(await db.select().from(schema.links)).toHaveLength(5);
  });
});
