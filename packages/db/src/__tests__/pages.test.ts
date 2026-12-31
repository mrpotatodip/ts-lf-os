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
  await db.insert(schema.user).values({ id: "account-ada", name: "Ada", email: "ada@example.com" });
}, 60_000);

afterAll(async () => {
  await client.close();
});

describe("Link", () => {
  it.each([{ type: "carousel" }, { animation: "shake" }])("is refused with %o", async (unknown) => {
    const [page] = await addPage(`links-${Object.keys(unknown).join()}`).returning();
    const link = { pageId: page?.id ?? "", position: 0, size: 4, ...unknown };

    await expect(db.insert(schema.links).values(link)).rejects.toHaveProperty("cause.code", "23514");
  });
});

describe("Username", () => {
  it("is refused when another differs only by capitals", async () => {
    await addPage("AdaFixture");

    await expect(addPage("adafixture")).rejects.toHaveProperty("cause.code", "23505");
  });
});
