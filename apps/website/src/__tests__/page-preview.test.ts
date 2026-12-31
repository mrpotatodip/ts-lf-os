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

const open = async (address: string) => {
  const worker = buildWorker(renderPage, () => ({ db: onDb, analyticsId: "G-LYNKFIRE" }));
  return worker(new Request(`http://localhost/${address}`), env);
};

const body = async (response: Response) =>
  (await response.text()).match(/<main\b[\s\S]*<\/main>/)?.[0] ?? "no Page was drawn";

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
  await db.insert(schema.user).values({ id: "account-preview", name: "Pre", email: "pre@example.com" });
  const [page] = await db
    .insert(schema.pages)
    .values({ accountId: "account-preview", username: "PreviewFixture", displayName: "Fixture" })
    .returning({ id: schema.pages.id });
  if (!page) throw new Error("No Page was added");
  await db.insert(schema.links).values({ pageId: page.id, position: 0, size: 4, label: "Fixture block" });
});

afterAll(async () => {
  await client.close();
});

describe("a Page previewed by its editor", () => {
  it("is narrow whatever the Page's Screen setting", async () => {
    const preview = await open("PreviewFixture?preview");

    expect(preview.status).toBe(200);
    const drawn = await body(preview);
    expect(drawn).toContain("Fixture block");
    expect(drawn).toContain("w-[320px] md:w-[510px]");
    expect(drawn).not.toContain("md:w-[950px]");
    expect(await body(await open("PreviewFixture"))).toContain("md:w-[950px]");
  });

  it("draws what a visitor of a narrow Page sees", async () => {
    await db.update(schema.pages).set({ screen: "preview" });

    const drawn = await body(await open("PreviewFixture?preview"));

    expect(drawn).toBe(await body(await open("PreviewFixture")));
    await db.update(schema.pages).set({ screen: "live" });
  });

  it("counts no visit", async () => {
    const html = await (await open("PreviewFixture?preview")).text();

    expect(html).toContain("Fixture block");
    expect(html).not.toContain("googletagmanager");
  });
});
