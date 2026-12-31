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

const show = async (username: string, design: PageFixture = {}, analyticsId = "") => {
  await db.insert(schema.pages).values({ accountId: "account-head", username, displayName: "Fixture", ...design });
  const worker = buildWorker(renderPage, () => ({ db: onDb, analyticsId }));
  return (await worker(new Request(`http://localhost/${username}`), env)).text();
};

const meta = (html: string, key: string) =>
  html.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`))?.[1];

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
  await db.insert(schema.user).values({ id: "account-head", name: "Head", email: "head@example.com" });
});

afterAll(async () => {
  await client.close();
});

describe("link preview", () => {
  it("shows the creator's title, description and image", async () => {
    const html = await show("Preview-Own", {
      metaTitle: "Fixture Studio",
      metaDescription: "Made-up maps",
      avatarImages: ["/fixtures/preview-1.png", "/fixtures/preview-2.png"],
    });

    expect(html).toContain("<title>Fixture Studio</title>");
    expect(meta(html, "description")).toBe("Preview-Own | Made-up maps");
    for (const prefix of ["og", "twitter"]) {
      expect(meta(html, `${prefix}:title`)).toBe("Fixture Studio");
      expect(meta(html, `${prefix}:description`)).toBe("Preview-Own | Made-up maps");
      expect(meta(html, `${prefix}:image`)).toBe("https://lynkfire.com/fixtures/preview-1.png");
    }
    expect(meta(html, "twitter:card")).toBe("summary_large_image");
    expect(meta(html, "og:url")).toBe("https://lynkfire.com/Preview-Own");
  });

  it("falls back to the Username and default avatar", async () => {
    const html = await show("preview-bare");

    expect(html).toContain("<title>preview-bare | Lynkfire</title>");
    expect(meta(html, "og:title")).toBe("preview-bare | Lynkfire");
    expect(meta(html, "og:description")).toBe("preview-bare | Lynkfire");
    expect(meta(html, "og:image")).toBe("https://lynkfire.com/default/default-avatar.png");
  });
});

describe("share", () => {
  it("offers a tweet of the Page address and a copy of the link", async () => {
    const html = await show("Share-Me");

    expect(html).toContain(
      'href="https://twitter.com/intent/tweet?url=https%3A%2F%2Flynkfire.com%2FShare-Me&amp;text=Check+out+my+%40lynkfire+page.+It+is+awesomeness%21"',
    );
    expect(html).toContain("Share profile");
    expect(html).toContain("Copy link");
  });
});

const loaded = (html: string) => [...html.matchAll(/gtag\("config","([^"]*)"\)/g)].map(([, id]) => id);

describe("analytics", () => {
  it("loads the Lynkfire and the owner's Google Analytics IDs", async () => {
    const html = await show("ga-both", { googleAnalyticsId: "G-OWNER123" }, "G-LYNK456");

    expect(html).toContain("https://www.googletagmanager.com/gtag/js?id=G-LYNK456");
    expect(loaded(html)).toEqual(["G-LYNK456", "G-OWNER123"]);
  });

  it.each([
    ["none", ""],
    ["script", 'G-1");alert(1);("'],
    ["tag", "G-1</script><script>alert(1)"],
    ["lower-case", "g-owner123"],
    ["other-kind", "UA-123-1"],
  ])("refuses an owner ID that is %s", async (kind, googleAnalyticsId) => {
    const html = await show(`ga-bad-${kind}`, { googleAnalyticsId }, "G-LYNK456");

    expect(loaded(html)).toEqual(["G-LYNK456"]);
    expect(html).not.toContain("alert(1);");
  });

  it("loads nothing when no ID is set", async () => {
    const html = await show("ga-off");

    expect(html).not.toContain("googletagmanager");
  });
});

describe("font files", () => {
  it("loads the fonts a creator can choose", async () => {
    const html = await show("font-files");

    for (const family of ["Open+Sans", "Playfair+Display", "Space+Mono", "Montserrat", "Silkscreen"]) {
      expect(html).toContain(`family=${family}`);
    }
  });
});
