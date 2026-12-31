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

const CLASH = exportOf({
  Profile: { AnaArt: profileOf("uid-ana"), anaart: profileOf("uid-cy"), ben: profileOf("uid-ben") },
  Pro: { anaart: { isActive: true, via: "invited" } },
});

const usernames = async () => (await moved.pages()).map((page) => page.username);

describe("Usernames that differ only by capitals", () => {
  it("both move, each keeping its spelling and owner", async () => {
    const report = await importPages(moved.db, CLASH);

    expect(report.clashes).toStrictEqual([]);
    expect(await usernames()).toStrictEqual(["AnaArt", "anaart", "ben"]);
    expect(await readPage(moved.db, "anaart")).toMatchObject({ isPro: true, proVia: "invited" });
    expect((await importPages(moved.db, CLASH)).pages).toMatchObject({ created: 0, updated: 0, unchanged: 3 });
  });

  it("are reported when an answer gives a Page a spelling of another", async () => {
    const report = await importPages(moved.db, CLASH, '{"ben":"anaart"}');

    expect(report.clashes).toStrictEqual([["AnaArt", "anaart", "ben"]]);
    expect(await usernames()).toStrictEqual([]);
  });

  it("move under the name the owner gives, with their Account's Pro", async () => {
    const report = await importPages(moved.db, CLASH, '{"anaart":"ana_two"}');

    expect(report.clashes).toStrictEqual([]);
    expect(await usernames()).toStrictEqual(["AnaArt", "ana_two", "ben"]);
    expect(await readPage(moved.db, "ana_two")).toMatchObject({ isPro: true, proVia: "invited" });
  });

  it("leave out the Page the owner drops", async () => {
    const report = await importPages(moved.db, CLASH, '{"anaart":null}');

    expect(await usernames()).toStrictEqual(["AnaArt", "ben"]);
    expect(report.dropped).toStrictEqual(["anaart"]);
  });

  it.each([["{}"], ['{"anaart":null}']])("still gives the Account its Pro with the answer %s", async (answer) => {
    await importPages(moved.db, CLASH, answer);

    expect(await moved.accounts()).toContainEqual(expect.objectContaining({ id: "uid-cy", isPro: true }));
  });

  it.each([
    ['{"anaart":"Ana Two"}', "is not a Username a Page can take"],
    ['{"anart":"ana_two"}', "is not in the export"],
  ])("refuses the answer %s before anything moves", async (answer, reason) => {
    await expect(importPages(moved.db, CLASH, answer)).rejects.toThrow(reason);
    expect(await usernames()).toStrictEqual([]);
  });
});
