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

const move = (address: string) =>
  importPages(moved.db, exportOf({ Profile: { AnaArt: profileOf("uid-ana", [{ cols: 4, link: address }]) } }));

describe("a Link address", () => {
  it.each([
    ["www.example.com", "https://www.example.com"],
    ["example.com/shop?item=2", "https://example.com/shop?item=2"],
    ["//example.com/a", "https://example.com/a"],
    ["ana@example.com", "mailto:ana@example.com"],
    ["  https://example.com  ", "https://example.com"],
  ])("repairs %j and reports the change", async (from, to) => {
    const report = await move(from);

    expect(await moved.links()).toMatchObject([{ url: to }]);
    expect(report.changedAddresses).toStrictEqual([{ username: "AnaArt", link: 1, from, to }]);
  });

  it.each(["javascript:alert(1)", "data:text/html,hi", "ftp://example.com", "/AnaArt", "see my shop", "+1 555 0100"])(
    "refuses %j, keeps the Link without it and reports it",
    async (address) => {
      const report = await move(address);

      expect(await moved.links()).toMatchObject([{ url: "" }]);
      expect(report.refusedAddresses).toStrictEqual([{ username: "AnaArt", link: 1, address }]);
    },
  );

  it.each(["https://example.com/a", "mailto:ana@example.com", "tel:+15550100"])("keeps %j", async (address) => {
    const report = await move(address);

    expect(await moved.links()).toMatchObject([{ url: address }]);
    expect([report.changedAddresses, report.refusedAddresses]).toStrictEqual([[], []]);
  });

  it.each(["", "https://", "http://"])("reads the blank %j as no address", async (address) => {
    const report = await move(address);

    expect(await moved.links()).toMatchObject([{ url: "" }]);
    expect([report.changedAddresses, report.refusedAddresses]).toStrictEqual([[], []]);
  });
});
