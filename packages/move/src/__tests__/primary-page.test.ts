import { listOwnPages } from "@repo/db";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { importAccounts, importPages } from "../index.ts";
import { exportOf, type Moved, openMoved, profileOf } from "./sample-export.ts";

let moved: Moved;

beforeEach(async () => {
  moved = await openMoved();
});

afterEach(async () => {
  await moved.close();
});

const EXTRA_FIRST = exportOf({ Profile: { ana_side: profileOf("uid-ana"), AnaArt: profileOf("uid-ana") } });

const ownUsernames = async () => (await listOwnPages(moved.db, "uid-ana")).map((page) => page.username);

const displayName = (name: string) =>
  JSON.stringify({ users: [{ localId: "uid-ana", email: "ana@example.com", displayName: name }] });

describe("an Account's primary Page", () => {
  it("is the one named by its display name, listed first", async () => {
    await importPages(moved.db, EXTRA_FIRST);

    expect(await ownUsernames()).toStrictEqual(["AnaArt", "ana_side"]);
  });

  it("stays primary when the move runs again", async () => {
    await importPages(moved.db, EXTRA_FIRST);

    const report = await importPages(moved.db, EXTRA_FIRST);

    expect(report.pages).toStrictEqual({ total: 2, created: 0, updated: 0, unchanged: 2 });
    expect(await ownUsernames()).toStrictEqual(["AnaArt", "ana_side"]);
  });

  it("stays primary under a new Username from the resolutions", async () => {
    await importPages(moved.db, EXTRA_FIRST, JSON.stringify({ AnaArt: "ana_main" }));

    expect(await ownUsernames()).toStrictEqual(["ana_main", "ana_side"]);
  });

  it("follows a display name changed in a later export", async () => {
    const mainFirst = exportOf({ Profile: { AnaArt: profileOf("uid-ana"), ana_side: profileOf("uid-ana") } });
    await importPages(moved.db, mainFirst);

    await importAccounts(moved.db, displayName("ana_side"));
    await importPages(moved.db, mainFirst);

    expect(await ownUsernames()).toStrictEqual(["ana_side", "AnaArt"]);
  });
});
