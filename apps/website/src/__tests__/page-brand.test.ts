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

type PageFixture = Partial<typeof schema.pages.$inferInsert>;
type AccountFixture = Omit<typeof schema.accounts.$inferInsert, "id">;

const show = async (username: string, design: PageFixture = {}, account?: AccountFixture) => {
  const accountId = `account-${username}`;
  if (account) await db.insert(schema.accounts).values({ id: accountId, ...account });
  await db.insert(schema.pages).values({ accountId, username, displayName: "Fixture", ...design });
  const worker = buildWorker(renderPage, () => ({ db: onDb }));
  const html = await (await worker(new Request(`http://localhost/${username}`), env)).text();
  return html.replaceAll(/<script\b[\s\S]*?<\/script>/g, "");
};

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
});

afterAll(async () => {
  await client.close();
});

const pro = { isPro: true };

describe("logo", () => {
  const ownLogo = { logoImage: "/fixtures/own-logo.png" };

  it("shows a Pro creator's logo, linking to Lynkfire", async () => {
    const html = await show("logo-pro", ownLogo, pro);

    expect(html).toContain('src="/fixtures/own-logo.png"');
    expect(html).toMatch(/<a [^>]*href="https:\/\/lynkfire\.com"[^>]*>(<[^>]*>)*<img [^>]*own-logo/);
  });

  it.each([
    ["without-pro", ownLogo, { isPro: false }],
    ["without-account", ownLogo, undefined],
    ["without-logo", {}, pro],
    ["bad-logo", { logoImage: "javascript:alert(1)" }, pro],
  ])("shows the Lynkfire logo on a Page %s", async (kind, design, account) => {
    const html = await show(`logo-${kind}`, design, account);

    expect(html).toContain('src="/default/default-logo.png"');
    expect(html).not.toContain("own-logo");
  });
});

describe("favicon", () => {
  it("uses the creator's favicon, with or without Pro", async () => {
    const html = await show("favicon-own", { faviconImage: "/fixtures/own-favicon.png" });

    expect(html).toMatch(/<link rel="icon" href="\/fixtures\/own-favicon\.png"/);
  });

  it("uses the avatar as the touch icon", async () => {
    const html = await show("favicon-touch", { avatarImages: ["/fixtures/touch-avatar.png"] });

    expect(html).toMatch(/<link rel="apple-touch-icon" href="\/fixtures\/touch-avatar\.png"/);
  });

  it("refuses a favicon that is not an image address", async () => {
    const html = await show("favicon-bad", { faviconImage: "javascript:alert(1)" });

    expect(html).not.toContain('rel="icon"');
  });
});
