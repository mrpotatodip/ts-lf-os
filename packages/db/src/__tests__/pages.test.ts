import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { copyPage } from "../copy-page.ts";
import { readPage } from "../page.ts";
import * as schema from "../schema/index.ts";

const client = new PGlite();
const db = drizzle(client, { schema, casing: "snake_case" });

const addPage = (username: string, capitalTwin = false) =>
  db.insert(schema.pages).values({ accountId: "account-ada", username, displayName: "Fixture", capitalTwin });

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

describe("A moved Username that another differs from only by capitals", () => {
  beforeAll(async () => {
    await addPage("Foo");
    await addPage("foo", true);
    await addPage("Solo");
  });

  it.each(["Foo", "foo"])("opens its own Page at %s", async (username) => {
    expect(await readPage(db, username)).toMatchObject({ username });
  });

  it("opens no Page at a spelling that two Pages match", async () => {
    expect(await readPage(db, "FOO")).toBeUndefined();
  });

  it("leaves any spelling of a lone Username working", async () => {
    expect(await readPage(db, "sOLO")).toMatchObject({ username: "Solo" });
  });

  it("still refuses a new Page with another spelling", async () => {
    await expect(addPage("fOO")).rejects.toHaveProperty("cause.code", "23505");
  });

  it("lets the moved Page be copied under a new Username that stays protected", async () => {
    const [twin] = await db.select().from(schema.pages).where(eq(schema.pages.username, "foo"));

    await copyPage(db, twin?.id ?? "", "foo_copy");

    await expect(addPage("FOO_copy")).rejects.toHaveProperty("cause.code", "23505");
  });
});
