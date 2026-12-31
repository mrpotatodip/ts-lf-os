import { spendInviteCode } from "@repo/db";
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

const codeOf = (uid: string, isUsed: boolean) => ({
  uid,
  isActive: isUsed,
  created: "2025-03-04T05:06:07.000Z",
  type: "INVITE",
});

const invitation = { host: "uid-ana", client: "uid-ben", created: "2025-04-05T06:07:08.000Z" };

const UNUSED = exportOf({ Codes: { AAA1111: codeOf("uid-ana", false) } });
const SPENT = exportOf({ Codes: { AAA1111: codeOf("uid-ana", true) }, Referal: { AAA1111: invitation } });

const spentRow = {
  code: "AAA1111",
  hostAccountId: "uid-ana",
  createdAt: new Date("2025-03-04T05:06:07.000Z"),
  spentAt: new Date("2025-04-05T06:07:08.000Z"),
  spentByAccountId: "uid-ben",
};

describe("the Invite code move", () => {
  it("keeps an unused Invite code usable, and changes nothing when run again", async () => {
    const report = await importPages(moved.db, UNUSED);
    const again = await importPages(moved.db, UNUSED);

    expect(await moved.codes()).toStrictEqual([{ ...spentRow, spentAt: null, spentByAccountId: null }]);
    expect(report.inviteCodes).toStrictEqual({ created: 1, updated: 0, removed: 0, unchanged: 0 });
    expect(again.inviteCodes).toStrictEqual({ created: 0, updated: 0, removed: 0, unchanged: 1 });
  });

  it("keeps who invited whom as a spent Invite code", async () => {
    await importPages(moved.db, SPENT);

    expect(await moved.codes()).toStrictEqual([spentRow]);
    expect(await spendInviteCode(moved.db, "AAA1111", "uid-cy")).toBe(false);
  });

  it("spends a code that was used in the old app since the last move", async () => {
    await importPages(moved.db, UNUSED);

    const report = await importPages(moved.db, SPENT);

    expect(await moved.codes()).toStrictEqual([spentRow]);
    expect(report.inviteCodes).toStrictEqual({ created: 0, updated: 1, removed: 0, unchanged: 0 });
  });

  it("removes a code used since the last move that has no invitation record", async () => {
    await importPages(moved.db, UNUSED);

    const report = await importPages(moved.db, exportOf({ Codes: { AAA1111: codeOf("uid-ana", true) } }));

    expect(await moved.codes()).toStrictEqual([]);
    expect(report.inviteCodes).toStrictEqual({ created: 0, updated: 0, removed: 1, unchanged: 0 });
  });

  it("leaves a code spent in this app as spent", async () => {
    await importPages(moved.db, UNUSED);
    await spendInviteCode(moved.db, "AAA1111", "uid-cy");

    await importPages(moved.db, UNUSED);

    expect(await moved.codes()).toMatchObject([{ spentByAccountId: "uid-cy" }]);
  });

  it("reports a code or invitation record whose Account did not move", async () => {
    const report = await importPages(
      moved.db,
      exportOf({
        Codes: { BBB2222: codeOf("uid-gone", false) },
        Referal: { CCC3333: { ...invitation, client: "uid-gone" } },
      }),
    );

    expect(await moved.codes()).toStrictEqual([]);
    expect(report.failures).toStrictEqual([
      { collection: "Referal", id: "CCC3333", reason: "no Account for the invited creator" },
      { collection: "Codes", id: "BBB2222", reason: "no host Account" },
    ]);
  });
});
