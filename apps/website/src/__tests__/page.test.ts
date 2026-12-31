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

const open = (url: string) => buildWorker(renderPage, () => ({ db: onDb }))(new Request(`http://localhost${url}`), env);

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
  await db
    .insert(schema.user)
    .values(["ada", "bo", "cy", "di"].map((id) => ({ id: `account-${id}`, name: id, email: `${id}@example.com` })));
  await db.insert(schema.pages).values({
    accountId: "account-ada",
    username: "AdaFixture",
    displayName: "Ada Fixture",
    tag: "@adafixture",
    about: "Draws made-up maps.",
    avatarImages: ["/fixtures/ada-avatar.png"],
    coverImages: ["/fixtures/ada-cover.png"],
  });
});

afterAll(async () => {
  await client.close();
});

describe("GET /{username}", () => {
  it("shows the display name, tag and about text", async () => {
    const response = await open("/AdaFixture");
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain("Ada Fixture");
    expect(html).toContain("@adafixture");
    expect(html).toContain("Draws made-up maps.");
  });

  it("shows the avatar and cover", async () => {
    const html = await (await open("/AdaFixture")).text();

    expect(html).toContain('src="/fixtures/ada-avatar.png"');
    expect(html).toContain('src="/fixtures/ada-cover.png"');
  });

  it("shows the default avatar and cover when the Page has none", async () => {
    await db.insert(schema.pages).values({ accountId: "account-bo", username: "bo", displayName: "Bo Fixture" });

    const html = await (await open("/bo")).text();

    expect(html).toContain('src="/default/default-avatar.png"');
    expect(html).toContain('src="/default/default-cover.png"');
  });

  it("puts several cover images in a carousel with a next button", async () => {
    await db.insert(schema.pages).values({
      accountId: "account-cy",
      username: "cy",
      displayName: "Cy Fixture",
      coverImages: ["/fixtures/cy-cover-1.png", "/fixtures/cy-cover-2.png"],
    });

    const html = await (await open("/cy")).text();

    expect(html).toContain('src="/fixtures/cy-cover-1.png"');
    expect(html).toContain('src="/fixtures/cy-cover-2.png"');
    expect(html).toContain("Next slide");
  });

  it("shows one of several avatars, not always the same one", async () => {
    await db.insert(schema.pages).values({
      accountId: "account-di",
      username: "di",
      displayName: "Di Fixture",
      avatarImages: ["/fixtures/di-avatar-1.png", "/fixtures/di-avatar-2.png"],
    });

    const loads = await Promise.all(Array.from({ length: 40 }, async () => (await open("/di")).text()));
    const shown = loads.map((html) => html.match(/src="\/fixtures\/di-avatar-\d\.png"/g));

    expect(shown.map((matches) => matches?.length)).toEqual(Array.from({ length: 40 }, () => 1));
    expect(new Set(shown.map((matches) => matches?.[0])).size).toBe(2);
  });

  it.each(["/adafixture", "/ADAFIXTURE"])("shows the Page at %s", async (url) => {
    const response = await open(url);

    expect(response.status).toBe(200);
    expect(await response.text()).toContain("Ada Fixture");
  });

  it("shows the not found screen for an unknown Username", async () => {
    const response = await open("/nobody");
    const html = await response.text();

    expect(response.status).toBe(404);
    expect(html).toContain("Not Found");
    expect(html).toContain("Could not find requested page.");
    expect(html).toContain("Return to Home");
  });
});
