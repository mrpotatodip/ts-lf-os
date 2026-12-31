import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import * as schema from "../schema/index.ts";

const client = new PGlite();
const db = drizzle(client, { schema, casing: "snake_case" });

const addPage = (username: string) =>
  db.insert(schema.pages).values({ accountId: "account-ada", username, displayName: "Fixture" });

beforeAll(async () => {
  await migrate(db, { migrationsFolder: fileURLToPath(new URL("../../migrations", import.meta.url)) });
}, 60_000);

afterAll(async () => {
  await client.close();
});

describe("Username", () => {
  it("is refused when another differs only by capitals", async () => {
    await addPage("AdaFixture");

    await expect(addPage("adafixture")).rejects.toHaveProperty("cause.code", "23505");
  });
});
