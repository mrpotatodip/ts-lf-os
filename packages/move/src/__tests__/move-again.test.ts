import { links, pages } from "@repo/db";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { importPages } from "../index.ts";
import { exportOf, type Moved, openMoved } from "./sample-export.ts";

let moved: Moved;

beforeEach(async () => {
  moved = await openMoved();
});

afterEach(async () => {
  await moved.close();
});

const first = { cols: 2, label: "First", link: "https://example.com/1", startsAt: "2026-01-02T03:04:05Z" };
const second = { cols: 4, label: "Second", link: "https://example.com/2" };

const exportWith = (name: string, linkList: (typeof first | typeof second)[]) =>
  exportOf({
    Profile: {
      AnaArt: {
        uid: "uid-ana",
        info: { name },
        avatar: { image: "https://images.example.com/a.png" },
        fonts: { profilename_fontfamily: "font-OpenSans", profilename_fontStyle: "italic" },
        links: linkList,
      },
    },
    Pro: { AnaArt: { isActive: true, via: "sponsor" } },
  });

const rows = async () => [await moved.accounts(), await moved.pages(), await moved.links()];

describe("moving the Pages again", () => {
  it("changes nothing when the export has not changed", async () => {
    await importPages(moved.db, exportWith("Ana", [first, second]));
    const before = await rows();

    const report = await importPages(moved.db, exportWith("Ana", [first, second]));

    expect(await rows()).toStrictEqual(before);
    expect(report.pages).toStrictEqual({ total: 1, created: 0, updated: 0, unchanged: 1 });
    expect(report.accounts).toStrictEqual({ proChanged: 0 });
  });

  it.each([
    ["a new name", "Ana B", [first, second]],
    ["Links in a new order", "Ana", [second, first]],
    ["a removed Link", "Ana", [first]],
  ])("takes %s from a later export", async (_change, name, linkList) => {
    await importPages(moved.db, exportWith("Ana", [first, second]));

    const report = await importPages(moved.db, exportWith(name, linkList));

    expect(report.pages).toStrictEqual({ total: 1, created: 0, updated: 1, unchanged: 0 });
    expect((await moved.pages()).map((page) => page.displayName)).toStrictEqual([name]);
    expect((await moved.links()).map((link) => link.label)).toStrictEqual(linkList.map((link) => link.label));
  });

  it("gives back the type and animation to a Link an earlier move had flattened", async () => {
    const video = { ...first, link_type: "youtube", link_animation: "flash" };
    await importPages(moved.db, exportWith("Ana", [video]));
    await moved.db.update(links).set({ type: "link", animation: "none" });

    const report = await importPages(moved.db, exportWith("Ana", [video]));

    expect(report.pages).toStrictEqual({ total: 1, created: 0, updated: 1, unchanged: 0 });
    expect(await moved.links()).toMatchObject([{ type: "youtube", animation: "flash" }]);
  });

  it("leaves a Page another Account holds under that Username, and reports it", async () => {
    await moved.db.insert(pages).values({ accountId: "uid-ben", username: "anaart", displayName: "Ben" });

    const report = await importPages(moved.db, exportWith("Ana", [first]));

    expect((await moved.pages()).map((page) => [page.accountId, page.displayName])).toStrictEqual([["uid-ben", "Ben"]]);
    expect(await moved.links()).toStrictEqual([]);
    expect(report.failures).toStrictEqual([
      { collection: "Profile", id: "AnaArt", reason: "Username belongs to another Account" },
    ]);
  });
});
