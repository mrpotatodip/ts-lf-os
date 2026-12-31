import { existsSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { buildWorker } from "#/app";
import { renderPage } from "#/lib/render-page";

const env = { HYPERDRIVE: { connectionString: "unused" } };
const db = () => Promise.reject(new Error("the home page reads no data"));

const open = () => buildWorker(renderPage, () => ({ db }))(new Request("http://localhost/"), env);

const readHtml = async () => (await open()).text();

const linksIn = (html: string) =>
  [...html.matchAll(/<a [^>]*?href="([^"]*)"[^>]*>(.*?)<\/a>/gs)].map(([, href, inner]) => [
    inner?.replace(/<[^>]*>/g, "").trim(),
    href,
  ]);

describe("GET /", () => {
  it("sends the sign-up buttons to the sign-up address", async () => {
    const links = linksIn(await readHtml());
    const signUp = "https://dashboard.lynkfire.com/register";

    expect(links).toContainEqual(["Get Started", signUp]);
    expect(links).toContainEqual(["Create a Page", signUp]);
    expect(links).toContainEqual(["Join our Community", signUp]);
  });

  it("links to Patreon, Gridify and the social accounts as the current page does", async () => {
    const links = linksIn(await readHtml());

    expect(links.slice(-6)).toEqual([
      ["Twitter", "https://twitter.com/lynkfire"],
      ["Instagram", "https://www.instagram.com/lynk.fire"],
      ["Patreon", "https://www.patreon.com/lynkfire"],
      ["Discord", "https://discord.com/invite/QFHe6PPrfk"],
      ["Gridify", "https://gridify.xyz"],
      ["Request an Invite", "https://forms.gle/aK6Q4PuRbZBhLHFd9"],
    ]);
    expect(links).toContainEqual(["Join Waitlist", "https://gridify.xyz"]);
    expect(links).toContainEqual(["Become a Patron", "https://www.patreon.com/lynkfire"]);
    expect(links).toContainEqual(["Visit our Patreon", "https://www.patreon.com/lynkfire"]);
    expect(links).toContainEqual(["Become one of them", "https://www.patreon.com/lynkfire"]);
  });

  it("shows the creator and tier cards of each carousel", async () => {
    const carousels = [...(await readHtml()).matchAll(/aria-roledescription="carousel".*?Next slide/gs)];
    const patreon = "https://www.patreon.com/lynkfire/membership?view_as=patron";
    const patrons = [
      ["@Grumpii", "/Grumpii"],
      ["@norcal_guy", "/norcal_guy"],
      ["@ZuGo", "/ZuGo"],
      ["@alemotion", "/alemotion"],
    ];

    expect(carousels.map(([carousel]) => linksIn(carousel))).toEqual([
      [
        ["@joyhog", "/joyhog"],
        ["@Witjk", "/Witjk"],
        ["@zigor", "/zigor"],
        ["@vanta", "/vanta"],
        ["@coolermint", "/coolermint"],
        ["@Abalastegui", "/Abalastegui"],
        ["@renna", "/renna"],
      ],
      [
        ["@ArtOfGriff", "/ArtOfGriff"],
        ["@MechNuggets", "/MechNuggets"],
        ["@nanieko", "/nanieko"],
        ["@alangnft", "/alangnft"],
      ],
      patrons,
      [
        ["", patreon],
        ["", patreon],
        ["", patreon],
      ],
      patrons,
    ]);
  });

  it("has a file for every picture it shows", async () => {
    const html = await readHtml();
    const pictures = [...html.matchAll(/(?:<img [^>]*?src="|url\(&#x27;)([^"&]+)/g)].map(([, path]) => path ?? "");
    const missing = pictures.filter((path) => !existsSync(new URL(`../../public${path}`, import.meta.url)));

    expect(pictures).toHaveLength(23);
    expect(missing).toEqual([]);
  });

  it("counts visits with the configured Google Analytics ID", async () => {
    const worker = buildWorker(renderPage, () => ({ db, homeAnalyticsId: "G-HOMEFIXTURE" }));
    const html = await (await worker(new Request("http://localhost/"), env)).text();

    expect(html).toContain('src="https://www.googletagmanager.com/gtag/js?id=G-HOMEFIXTURE"');
    expect(html).toContain('gtag("config","G-HOMEFIXTURE");');
  });

  it("loads no analytics when no ID is configured", async () => {
    expect(await readHtml()).not.toContain("googletagmanager");
  });

  it("describes the page for search and link previews", async () => {
    const html = await readHtml();

    expect(html).toContain('<meta name="description" content="The creative link in bio"/>');
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image"/>');
    expect(html).toContain('<meta name="twitter:image" content="https://lynkfire.com/twitter-card.png"/>');
    expect(html).toContain('<meta name="twitter:creator" content="@lynkfire"/>');
  });

  it("shows every section in the order of the current page", async () => {
    const html = await readHtml();
    const titles = [...html.matchAll(/<h([12])[^>]*>(.*?)<\/h\1>/gs)].map(([, , inner]) =>
      inner
        ?.replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    );

    expect(titles).toEqual([
      "The Creative link in bio page",
      "Your Branding and Identity",
      "Lynkfire",
      "A New Way to Showcase Creativity Gridify",
      "Support us on Patreon in building our dream",
      "Check our Patreon membership tiers",
      "our beautiful Sponsors",
    ]);
  });
});
