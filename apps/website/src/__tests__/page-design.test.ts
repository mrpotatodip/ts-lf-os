import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { type OnDb, schema } from "@repo/db";
import { eq } from "drizzle-orm";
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

const addPage = async (username: string, design: PageFixture = {}) => {
  const accountId = `account-${username}`;
  await db.insert(schema.user).values({ id: accountId, name: username, email: `${username}@example.com` });
  await db.insert(schema.pages).values({ accountId, username, displayName: "Fixture", ...design });
};

const open = async (username: string) => {
  const worker = buildWorker(renderPage, () => ({ db: onDb }));
  return (await worker(new Request(`http://localhost/${username}`), env)).text();
};

const visible = (html: string) => html.replaceAll(/<script\b[\s\S]*?<\/script>/g, "");

const show = async (username: string, design: PageFixture = {}) => {
  await addPage(username, design);
  return visible(await open(username));
};

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
});

afterAll(async () => {
  await client.close();
});

describe("theme", () => {
  it("shows a dark Page dark, with a button to switch to light", async () => {
    const html = await show("theme-dark", { theme: "dark" });

    expect(html).toMatch(/class="dark[ "]/);
    expect(html).toContain('aria-label="Switch to light theme"');
  });

  it("shows a Page light unless its creator chose dark", async () => {
    const html = await show("theme-unset");

    expect(html).not.toMatch(/class="dark[ "]/);
    expect(html).toContain('aria-label="Switch to dark theme"');
  });
});

describe("background", () => {
  it.each([
    ["hex", "#e91e63"],
    ["short-hex", "#000"],
    ["named", "rebeccapurple"],
    ["rgb", "rgb(10, 20, 30)"],
    ["hsl", "hsla(200, 50%, 40%, 0.5)"],
  ])("paints a %s background colour", async (kind, backgroundColor) => {
    const html = await show(`bg-colour-${kind}`, { backgroundColor });

    expect(html).toContain(`background-color:${backgroundColor}`);
  });

  it.each([
    ["stored", "https://files.example.com/bg%2Fone.png?alt=media&token=fixture"],
    ["default", "/default/default.png"],
  ])("shows a %s background image", async (kind, backgroundImage) => {
    const html = await show(`bg-image-${kind}`, { backgroundImage });

    expect(html).toContain(`background-image:url(&quot;${backgroundImage.replaceAll("&", "&amp;")}&quot;)`);
  });

  it.each([
    ["extra-rule", "red;position:fixed"],
    ["url", "url(https://bad.example.com/c.png)"],
    ["function", "var(--fixture)"],
    ["expression", "expression(alert(1))"],
  ])("refuses a background colour with an %s", async (kind, backgroundColor) => {
    const html = await show(`bg-bad-colour-${kind}`, { backgroundColor });

    expect(html).not.toContain("background-color:");
  });

  it.each([
    ["script", "javascript:alert(1)"],
    ["data", "data:image/png;base64,fixture"],
    ["quote", 'https://bad.example.com/a.png");position:fixed;x:url("'],
    ["backslash", "https://bad.example.com/a\\22 .png"],
    ["protocol-relative", "//bad.example.com/a.png"],
  ])("refuses a background image with a %s", async (kind, backgroundImage) => {
    const html = await show(`bg-bad-image-${kind}`, { backgroundImage });

    expect(html).not.toContain("background-image:");
  });
});

const nameOf = (html: string) => html.match(/<h1 [^>]*>/)?.[0] ?? "";
const aboutOf = (html: string) => html.match(/<p [^>]*>(?=Fixture about)/)?.[0] ?? "";

describe("fonts", () => {
  it.each([
    "font-OpenSans",
    "font-Profile_Playfair",
    "font-Profile_SpaceMono",
    "font-Profile_Montserrat",
    "font-Profile_Silkscreen",
  ])("writes the display name in %s", async (family) => {
    const html = await show(`font-${family}`, { fonts: { name: { family } } });

    expect(nameOf(html)).toContain(family);
  });

  it("writes the display name and about text each in their own font", async () => {
    const html = await show("font-groups", {
      about: "Fixture about",
      fonts: {
        name: { family: "font-Profile_Playfair", weight: "font-normal", style: "italic" },
        about: { family: "font-Profile_SpaceMono", weight: "font-bold", style: "not-italic" },
      },
    });

    expect(nameOf(html)).toContain("font-Profile_Playfair font-normal italic");
    expect(aboutOf(html)).toContain("font-Profile_SpaceMono font-bold not-italic");
    expect(nameOf(html)).not.toContain("font-extrabold");
  });

  it("writes Link labels and descriptions in the Link font", async () => {
    await addPage("font-links", { fonts: { link: { family: "font-OpenSans", weight: "font-normal" } } });
    const [page] = await db.select().from(schema.pages).where(eq(schema.pages.username, "font-links"));
    await db.insert(schema.links).values({
      pageId: page?.id ?? "",
      position: 0,
      size: 2,
      label: "Fixture label",
      description: "Fixture words",
    });

    const html = visible(await open("font-links"));

    expect(html.match(/<h2 [^>]*>(?=Fixture label)/)?.[0]).toContain("font-OpenSans font-normal");
    expect(html.match(/<p [^>]*>(?=Fixture words)/)?.[0]).toContain("font-OpenSans font-normal");
  });

  it("refuses a font, weight or style outside the listed values", async () => {
    const html = await show("font-bad", {
      fonts: { name: { family: "fixed", weight: "hidden", style: "inset-0" } },
    });

    expect(nameOf(html)).toContain("font-extrabold");
    expect(nameOf(html)).not.toMatch(/[" ](fixed|hidden|inset-0)[" ]/);
  });
});
