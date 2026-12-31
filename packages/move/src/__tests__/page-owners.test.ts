import { readPage } from "@repo/db";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { importPages } from "../index.ts";
import { exportOf, type Moved, openMoved, profileOf } from "./sample-export.ts";

let moved: Moved;

beforeEach(async () => {
  moved = await openMoved();
});

afterEach(async () => {
  await moved.close();
});

const OWNED = {
  Profile: {
    AnaArt: profileOf("uid-ana"),
    ana_side: profileOf("uid-ana"),
    ben: profileOf("uid-ben"),
  },
  Pro: {
    AnaArt: { uid: "uid-ana", isActive: true, via: "patreon" },
    ana_side: { id: "ana_side", uid: "uid-ana" },
    ben: { uid: "uid-ben", isActive: false, via: "default" },
  },
  Roles: { AnaArt: { id: "AnaArt", uid: "uid-ana", access: ["ana_side"] } },
};

describe("who owns a moved Page", () => {
  it("puts an extra Page on the owning Account and gives it that Account's Pro", async () => {
    await importPages(moved.db, exportOf(OWNED));

    expect((await moved.pages()).map((page) => [page.username, page.accountId])).toStrictEqual([
      ["AnaArt", "uid-ana"],
      ["ana_side", "uid-ana"],
      ["ben", "uid-ben"],
    ]);
    expect(await readPage(moved.db, "ana_side")).toMatchObject({ isPro: true, proVia: "patreon" });
    expect(await readPage(moved.db, "ben")).toMatchObject({ isPro: false, proVia: "default" });
  });

  it("takes Pro from the Account's first Page even when an extra Page says otherwise", async () => {
    const report = await importPages(
      moved.db,
      exportOf({ ...OWNED, Pro: { ...OWNED.Pro, ana_side: { isActive: false, via: "sponsor" } } }),
    );

    expect(await readPage(moved.db, "AnaArt")).toMatchObject({ isPro: true, proVia: "patreon" });
    expect(report.accounts).toStrictEqual({ proChanged: 1 });
  });

  it("reports a Page whose Account did not move, and moves the rest", async () => {
    const report = await importPages(
      moved.db,
      exportOf({ Profile: { ghost: profileOf("uid-gone"), ben: profileOf("uid-ben") } }),
    );

    expect((await moved.pages()).map((page) => page.username)).toStrictEqual(["ben"]);
    expect(report.failures).toStrictEqual([{ collection: "Profile", id: "ghost", reason: "no Account" }]);
  });

  it("follows the Page's own record and reports a Roles record that disagrees", async () => {
    const report = await importPages(
      moved.db,
      exportOf({ Profile: { ben: profileOf("uid-ben") }, Roles: { AnaArt: { uid: "uid-ana", access: ["ben"] } } }),
    );

    expect((await moved.pages()).map((page) => page.accountId)).toStrictEqual(["uid-ben"]);
    expect(report.notices).toStrictEqual([
      { collection: "Roles", id: "AnaArt", reason: "lists ben, which belongs to another Account" },
    ]);
  });

  it("finds the owner in Roles when the Page's own record names none", async () => {
    await importPages(
      moved.db,
      exportOf({ Profile: { ana_side: profileOf("") }, Roles: { AnaArt: { uid: "uid-ana", access: ["ana_side"] } } }),
    );

    expect((await moved.pages()).map((page) => page.accountId)).toStrictEqual(["uid-ana"]);
  });
});
