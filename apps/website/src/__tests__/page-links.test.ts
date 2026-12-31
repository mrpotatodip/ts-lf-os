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

type LinkFixture = Omit<typeof schema.links.$inferInsert, "pageId" | "position" | "size"> & {
  position?: number;
  size?: number;
};

const addPage = async (username: string, links: LinkFixture[]) => {
  const accountId = `account-${username}`;
  await db.insert(schema.user).values({ id: accountId, name: username, email: `${username}@example.com` });
  const [page] = await db
    .insert(schema.pages)
    .values({ accountId, username, displayName: "Fixture" })
    .returning({ id: schema.pages.id });
  if (!page) throw new Error("No Page was added");
  await db
    .insert(schema.links)
    .values(links.map((link, position) => ({ size: 1, position, ...link, pageId: page.id })));
};

const open = async (username: string) => {
  const worker = buildWorker(renderPage, () => ({ db: onDb }));
  return (await worker(new Request(`http://localhost/${username}`), env)).text();
};

const visible = (html: string) => html.replaceAll(/<script\b[\s\S]*?<\/script>/g, "");

const show = async (username: string, links: LinkFixture[]) => {
  await addPage(username, links);
  return visible(await open(username));
};

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
});

afterAll(async () => {
  await client.close();
});

describe("Links on a Page", () => {
  it("shows a link block with its label, description, image and address in a new tab", async () => {
    const html = await show("link-block", [
      {
        label: "Fixture maps",
        description: "Hand drawn",
        image: "/fixtures/maps.png",
        url: "https://example.com/maps",
      },
    ]);

    expect(html).toContain("Fixture maps");
    expect(html).toContain("Hand drawn");
    expect(html).toContain('src="/fixtures/maps.png"');
    expect(html).toMatch(
      /<a [^>]*href="https:\/\/example\.com\/maps"[^>]*target="_blank"[^>]*rel="noopener noreferrer"/,
    );
  });

  it("shows Links by their position, not by when they were added", async () => {
    const html = await show("link-order", [
      { label: "Fixture second", position: 1 },
      { label: "Fixture first", position: 0 },
    ]);

    expect(html.indexOf("Fixture first")).toBeLessThan(html.indexOf("Fixture second"));
  });

  it.each([
    [1, "md:w-[215px] md:h-[215px]"],
    [2, "md:w-[460px] md:h-[215px]"],
    [3, "md:w-[705px] md:h-[215px]"],
    [4, "md:w-[950px] md:h-[215px]"],
    [12, "md:w-[215px] md:h-[460px]"],
    [22, "md:w-[460px] md:h-[460px]"],
    [32, "md:w-[705px] md:h-[460px]"],
    [42, "md:w-[950px] md:h-[460px]"],
    [401, "md:w-[950px] md:h-[107.5px]"],
  ])("draws a block of size %d at its width and height", async (size, classes) => {
    const html = await show(`link-size-${size}`, [{ size, label: "Fixture" }]);

    expect(html).toContain(classes);
  });

  const linkFields = {
    label: "Fixture label",
    description: "Fixture words",
    image: "/fixtures/block.png",
    url: "https://example.com/block",
  };

  it("shows a text block with its image and words but no address", async () => {
    const html = await show("link-text", [{ ...linkFields, type: "text" }]);

    expect(html).toContain("Fixture label");
    expect(html).toContain("Fixture words");
    expect(html).toContain('src="/fixtures/block.png"');
    expect(html).not.toContain("https://example.com/block");
  });

  it("shows a section block as words only, with no image or address", async () => {
    const html = await show("link-section", [{ ...linkFields, type: "section" }]);

    expect(html).toContain("Fixture label");
    expect(html).toContain("Fixture words");
    expect(html).not.toContain("/fixtures/block.png");
    expect(html).not.toContain("https://example.com/block");
  });

  it("shows a Mallow block with its badge, address and countdown, without a description", async () => {
    const html = await show("link-mallow", [
      { ...linkFields, type: "mallow", endsAt: new Date("2999-01-01T00:00:00Z") },
    ]);

    expect(html).toContain("Fixture label");
    expect(html).not.toContain("Fixture words");
    expect(html).toContain('src="/mallow.png"');
    expect(html).toContain('href="https://example.com/block"');
    expect(html).toMatch(/>\d+<\/b><span[^>]*>D</);
    expect(html).toMatch(/>S</);
    expect(html).not.toContain("ENDED");
  });

  it("shows ENDED on a Mallow block whose countdown is over", async () => {
    const html = await show("link-mallow-ended", [
      { ...linkFields, type: "mallow", endsAt: new Date("2000-01-01T00:00:00Z") },
    ]);

    expect(html).toContain("ENDED");
  });

  it("paints the label and description in their chosen colours", async () => {
    const html = await show("link-colours", [{ ...linkFields, labelColor: "#e91e63", descriptionColor: "#009688" }]);

    expect(html).toMatch(/style="color:#e91e63"[^>]*>Fixture label</);
    expect(html).toMatch(/style="color:#009688"[^>]*>Fixture words</);
  });

  it.each([
    ["named", "red", "red"],
    ["rgb", "rgb(12, 34, 56)", "rgb(12, 34, 56)"],
    ["rgba", "rgba(12, 34, 56, 0.5)", "rgba(12, 34, 56, 0.5)"],
    ["spaced", " teal ", "teal"],
  ])("paints a %s colour as the current app stores it", async (kind, labelColor, painted) => {
    const html = await show(`link-colour-${kind}`, [{ ...linkFields, labelColor }]);

    expect(html).toContain(`style="color:${painted}"`);
  });

  it.each([
    ["trailing", "red;background:url(https://example.com/track)"],
    ["url", "url(https://example.com/track)"],
    ["nested", "rgb(url(https://example.com/track))"],
    ["variable", "var(--example.com/track)"],
  ])("drops a colour that is more than a colour: %s", async (kind, labelColor) => {
    const html = await show(`link-bad-colour-${kind}`, [{ ...linkFields, labelColor }]);

    expect(html).toContain("Fixture label");
    expect(html).not.toContain("example.com/track");
  });

  it.each([
    ["https", "https://example.com/a"],
    ["http", "http://example.com/a"],
    ["mail", "mailto:ada@example.com"],
    ["phone", "tel:+10000000000"],
  ])("links to a %s address", async (kind, url) => {
    const html = await show(`link-address-${kind}`, [{ label: "Fixture", url }]);

    expect(html).toContain(`href="${url}"`);
  });

  it.each([
    ["script", "javascript:alert(1)"],
    ["capital-script", " JavaScript:alert(1)"],
    ["data", "data:text/html,fixture"],
    ["vbscript", "vbscript:fixture"],
    ["relative", "/fixture-path"],
    ["empty", ""],
  ])("shows a block with a %s address without linking it", async (kind, url) => {
    const html = await show(`link-unsafe-${kind}`, [{ label: "Fixture label", url }]);

    const linked = [...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map(([, href]) => href ?? "");

    expect(html).toContain("Fixture label");
    expect(linked.filter((href) => !/^https:\/\/(lynkfire\.com$|twitter\.com\/intent\/)/.test(href))).toEqual([]);
  });

  const past = new Date("2000-01-01T00:00:00Z");
  const future = new Date("2999-01-01T00:00:00Z");

  it.each([
    ["not yet started", "link", { startsAt: future }],
    ["over", "link", { endsAt: past }],
    ["over", "text", { endsAt: past }],
    ["not yet started", "mallow", { startsAt: future }],
    ["switched off", "link", { hidden: true }],
  ])("sends nothing about a block that is %s (%s)", async (state, type, times) => {
    const username = `link-hidden-${type}-${state.replaceAll(" ", "-")}`;
    await addPage(username, [{ type, label: "Fixture hidden", ...times }]);

    expect(await open(username)).not.toContain("Fixture hidden");
  });

  it("shows a block between its start and end times", async () => {
    const html = await show("link-running", [{ label: "Fixture running", startsAt: past, endsAt: future }]);

    expect(html).toContain("Fixture running");
  });

  it.each(["popup", "youtube", "featured"])("shows a %s block as a link block", async (type) => {
    const html = await show(`link-${type}`, [{ ...linkFields, type }]);

    expect(html).toContain("Fixture label");
    expect(html).toContain("Fixture words");
    expect(html).toContain('src="/fixtures/block.png"');
    expect(html).toMatch(/<a [^>]*href="https:\/\/example\.com\/block"[^>]*target="_blank"/);
    expect(html).not.toContain("<iframe");
  });

  it("animates a block with the heartbeat animation", async () => {
    const html = await show("link-heartbeat", [{ label: "Fixture", animation: "heartbeat" }]);

    expect(html).toContain("animate-heartbeat");
  });

  it.each(["none", "flash"])("leaves a block with the %s animation still", async (animation) => {
    const html = await show(`link-animation-${animation}`, [{ label: "Fixture label", animation }]);

    expect(html).toContain("Fixture label");
    expect(html).not.toContain("animate-");
  });

  const images = ["/fixtures/multi-1.png", "/fixtures/multi-2.png"];

  it.each(["link", "text", "mallow"])("rotates the images of a multi-image %s block", async (type) => {
    const html = await show(`link-multi-${type}`, [{ ...linkFields, type, images }]);

    expect(html).toContain('src="/fixtures/multi-1.png"');
    expect(html).toContain('src="/fixtures/multi-2.png"');
    expect(html).toContain("Next slide");
    expect(html).not.toContain('src="/fixtures/block.png"');
  });

  it("draws no image for a block that has none", async () => {
    const html = await show("link-no-image", [{ label: "Fixture label" }]);

    expect(html).toContain("Fixture label");
    expect(html).not.toContain('alt="Fixture label"');
  });

  it("leaves out a block of an unknown size", async () => {
    const html = await show("link-unknown-size", [{ size: 7, label: "Fixture label" }]);

    expect(html).not.toContain("Fixture label");
  });
});
