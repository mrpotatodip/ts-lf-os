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

const DROP = {
  id: "abc1234",
  cols: 401,
  link_type: "mallow",
  label: "Drop",
  description: "New work",
  image: "https://images.example.com/a.png",
  images: ["https://images.example.com/a.png", "https://images.example.com/b.png"],
  link: "https://shop.example.com/drop",
  label_color: "#000000",
  description_color: "#ffffff",
  link_animation: "heartbeat",
  startsAt: "2026-01-02T03:04:05.000Z",
  endsAt: "",
  online: false,
};

const BARE = { id: "def5678", cols: 2, label: null, description: null, link: "https://", online: false };

const move = (linkList: (typeof DROP | typeof BARE)[]) =>
  importPages(moved.db, exportOf({ Profile: { AnaArt: profileOf("uid-ana", linkList) } }));

describe("the Link move", () => {
  it("lists each moved Link whose size the editor does not offer", async () => {
    const report = await move([DROP, { ...BARE, cols: 13 }]);

    expect(report.unofferedSizes).toStrictEqual([{ username: "AnaArt", link: 2, size: 13 }]);
  });

  it("moves an unknown type or animation as a plain, still Link and says so", async () => {
    const report = await move([{ ...DROP, link_type: "carousel", link_animation: "shake" }]);

    expect(await moved.links()).toMatchObject([{ type: "link", animation: "none" }]);
    expect(report.notices).toStrictEqual([
      { collection: "Profile", id: "AnaArt", reason: 'Link 1: unknown type "carousel" moved as "link"' },
      { collection: "Profile", id: "AnaArt", reason: 'Link 1: unknown animation "shake" moved as "none"' },
    ]);
  });

  it.each(["popup", "youtube", "featured"])("keeps the %s type and says nothing about it", async (type) => {
    const report = await move([{ ...DROP, link_type: type }]);

    expect(await moved.links()).toMatchObject([{ type }]);
    expect(report.notices).toStrictEqual([]);
  });

  it("keeps the flash animation and says nothing about it", async () => {
    const report = await move([{ ...DROP, link_animation: "flash" }]);

    expect(await moved.links()).toMatchObject([{ animation: "flash" }]);
    expect(report.notices).toStrictEqual([]);
  });

  it("keeps each Link's order, look and schedule, and shows it as the old Page did", async () => {
    await move([DROP, BARE]);

    expect(await moved.links()).toMatchObject([
      {
        position: 0,
        size: 401,
        type: "mallow",
        label: "Drop",
        description: "New work",
        image: "https://images.example.com/a.png",
        images: ["https://images.example.com/a.png", "https://images.example.com/b.png"],
        url: "https://shop.example.com/drop",
        labelColor: "#000000",
        descriptionColor: "#ffffff",
        animation: "heartbeat",
        startsAt: new Date("2026-01-02T03:04:05.000Z"),
        endsAt: null,
      },
      { position: 1, size: 2, type: "link", label: "", image: "", url: "", animation: "none", hidden: false },
    ]);
  });
});
