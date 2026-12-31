import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { type OnDb, schema } from "@repo/db";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildWorker } from "#/app";
import { renderPage } from "#/lib/render-page";

const migrationsFolder = fileURLToPath(new URL("../../../../packages/db/migrations", import.meta.url));
const env = { HYPERDRIVE: { connectionString: "unused" } };

const client = new PGlite();
const db = drizzle(client, { schema, casing: "snake_case" });
const onDb: OnDb = (run) => run(db);

const show = async (username: string, screen: string) => {
  const accountId = `account-${username}`;
  await db.insert(schema.user).values({ id: accountId, name: username, email: `${username}@example.com` });
  const [page] = await db
    .insert(schema.pages)
    .values({ accountId, username, displayName: "Fixture", screen })
    .returning({ id: schema.pages.id });
  await db.insert(schema.links).values({ pageId: page?.id ?? "", position: 0, size: 2, label: "Fixture label" });
  const worker = buildWorker(renderPage, () => ({ db: onDb }));
  return (await worker(new Request(`http://localhost/${username}`), env)).text();
};

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
});

afterAll(async () => {
  await client.close();
});

describe("screen", () => {
  it("shows a Page on the small screen at the small widths", async () => {
    const html = await show("screen-small", "preview");

    expect(html).toContain("w-[320px] md:w-[510px]");
    expect(html).toContain("w-[320px] h-[150px] md:w-[250px] md:h-[120px] text-xs");
    expect(html).not.toContain("md:w-[950px]");
  });

  it("shows a Page at full width unless its creator chose small", async () => {
    const html = await show("screen-default", "live");

    expect(html).toContain("w-[415px] flex-col gap-[15px] md:w-[950px]");
    expect(html).toContain("w-[415px] h-[200px] md:w-[460px] md:h-[215px]");
    expect(html).not.toContain("md:w-[510px]");
  });
});
