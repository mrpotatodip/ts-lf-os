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

describe("a broken record", () => {
  it("is reported when it is not a Page, and the rest move", async () => {
    const report = await importPages(moved.db, exportOf({ Profile: { AnaArt: [], ben: profileOf("uid-ben") } }));

    expect((await moved.pages()).map((page) => page.username)).toStrictEqual(["ben"]);
    expect(report.failures).toStrictEqual([{ collection: "Profile", id: "AnaArt", reason: "not a Page record" }]);
  });

  it("loses only a time that cannot be read, and says so", async () => {
    const link = { cols: 4, label: "Drop", startsAt: "soon", endsAt: "2026-05-06T07:08:09Z" };

    const report = await importPages(moved.db, exportOf({ Profile: { AnaArt: profileOf("uid-ana", [link]) } }));

    expect(await moved.links()).toMatchObject([{ startsAt: null, endsAt: new Date("2026-05-06T07:08:09.000Z") }]);
    expect(report.notices).toStrictEqual([
      { collection: "Profile", id: "AnaArt", reason: 'Link 1: unreadable time "soon" left empty' },
    ]);
  });

  it("gives an Account the default reason for Pro it does not know, and says so", async () => {
    const report = await importPages(
      moved.db,
      exportOf({ Profile: { AnaArt: profileOf("uid-ana") }, Pro: { AnaArt: { isActive: true, via: "gift" } } }),
    );

    expect(await moved.accounts()).toContainEqual(expect.objectContaining({ isPro: true, proVia: "default" }));
    expect(report.notices).toStrictEqual([
      { collection: "Pro", id: "AnaArt", reason: 'unknown Pro reason "gift" left as default' },
    ]);
  });
});
