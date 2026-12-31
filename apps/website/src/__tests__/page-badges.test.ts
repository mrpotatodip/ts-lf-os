import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { type OnDb, type ProVia, schema } from "@repo/db";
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
type AccountFixture = Pick<typeof schema.user.$inferInsert, "isPro" | "proVia">;

const open = async (username: string) => {
  const worker = buildWorker(renderPage, () => ({ db: onDb }));
  const html = await (await worker(new Request(`http://localhost/${username}`), env)).text();
  return html.replaceAll(/<script\b[\s\S]*?<\/script>/g, "");
};

const addPage = (username: string, accountId: string, design: PageFixture = {}) =>
  db.insert(schema.pages).values({ accountId, username, displayName: "Fixture", ...design });

const show = async (username: string, account: AccountFixture, design: PageFixture = {}) => {
  await db
    .insert(schema.user)
    .values({ id: `account-${username}`, name: username, email: `${username}@example.com`, ...account });
  await addPage(username, `account-${username}`, design);
  return open(username);
};

const badges = (html: string) => [...html.matchAll(/aria-label="([^"]*) badge"/g)].map(([, badge]) => badge);

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
});

afterAll(async () => {
  await client.close();
});

const creators = { mallowUsername: "ada-mallow", dripUsername: "ada-drip" };

describe("badges", () => {
  it.each<[ProVia, string[]]>([
    ["default", ["Pro"]],
    ["patreon", ["Pro", "Patreon"]],
    ["sponsor", ["Pro", "Sponsor"]],
    ["invited", ["Pro", "Featured"]],
  ])("shows the badges of a Pro Account with the reason %s", async (proVia, shown) => {
    const html = await show(`badge-${proVia}`, { isPro: true, proVia });

    expect(badges(html)).toEqual(shown);
  });

  it("shows no badge without Pro, whatever the reason and names say", async () => {
    const html = await show("badge-no-pro", { isPro: false, proVia: "patreon" }, creators);

    expect(badges(html)).toEqual([]);
    expect(html).not.toContain("ada-mallow");
    expect(html).not.toContain("ada-drip");
  });

  it("shows the badges of the owner Account on each of its Pages", async () => {
    await show("badge-first", { isPro: true, proVia: "sponsor" });
    await addPage("badge-second", "account-badge-first");

    expect(badges(await open("badge-second"))).toEqual(["Pro", "Sponsor"]);
  });

  it("links the Mallow and Drip badges to the creator's names", async () => {
    const html = await show("badge-creator", { isPro: true }, creators);

    expect(badges(html)).toEqual(["Pro", "Mallow", "Drip"]);
    expect(html).toContain('href="https://www.mallow.art/u/ada-mallow"');
    expect(html).toContain('href="https://drip.haus/ada-drip"');
    expect(html).toContain('src="/badge/drip.png"');
  });

  it("shows the Mallow and Drip badges for a wallet with no name, without a link", async () => {
    const html = await show("badge-wallet", { isPro: true }, { mallowWallet: "fixture", dripWallet: "fixture" });

    expect(badges(html)).toEqual(["Pro", "Mallow", "Drip"]);
    expect(html).toContain("Mallow Creator");
    expect(html).toContain("Drip Creator");
    expect(html).not.toContain("mallow.art/u/");
    expect(html).not.toContain("drip.haus/");
  });

  it("keeps a creator's name inside the badge address", async () => {
    const html = await show("badge-odd-name", { isPro: true }, { mallowUsername: "a/../b?c" });

    expect(html).toContain('href="https://www.mallow.art/u/a%2F..%2Fb%3Fc"');
  });
});
