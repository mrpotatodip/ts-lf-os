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

const ANA_PAGE = {
  id: "AnaArt",
  uid: "uid-ana",
  email: "ana@example.com",
  version: 2,
  info: { name: "Ana Art", tag: "@ana" },
  bio: "painter, muralist",
  bioAbout: "I paint walls.",
  avatar: { image: "https://images.example.com/avatar.png" },
  cover: { image: null, images: ["https://images.example.com/c1.png", "https://images.example.com/c2.png"] },
  css: { bg: { backgroundColor: "#112233", backgroundImage: "https://images.example.com/bg.png" } },
  theme: "dark",
  screen: "preview",
  logo: { image: "https://images.example.com/logo.png" },
  favicon: { image: "https://images.example.com/fav.png" },
  meta: { title: "Ana", description: "Walls" },
  analytics: { google_analytics_4: "G-ABC123" },
  fonts: {
    profilename_fontfamily: "font-OpenSans",
    profilename_fontweight: "font-bold",
    profilename_fontStyle: "italic",
    profilebio_fontfamily: "font-Profile_Playfair",
    profilelink_fontStyle: "not-italic",
  },
  web3: { mallow: "wallet-m", mallow_username: "ana_m", drip: "wallet-d", drip_username: "ana_d" },
  gallery: [{ id: "g1", type: "asset", image: "https://images.example.com/old.png" }],
  links: [],
};

describe("the Page move", () => {
  it("puts a Page on its Account with every field a screen reads or writes", async () => {
    const report = await importPages(moved.db, exportOf({ Profile: { AnaArt: ANA_PAGE } }));

    expect(report.pages).toStrictEqual({ total: 1, created: 1, updated: 0, unchanged: 0 });
    expect(await moved.pages()).toMatchObject([
      {
        accountId: "uid-ana",
        username: "AnaArt",
        displayName: "Ana Art",
        tag: "@ana",
        tags: "painter, muralist",
        about: "I paint walls.",
        avatarImages: ["https://images.example.com/avatar.png"],
        coverImages: ["https://images.example.com/c1.png", "https://images.example.com/c2.png"],
        backgroundColor: "#112233",
        backgroundImage: "https://images.example.com/bg.png",
        theme: "dark",
        screen: "preview",
        logoImage: "https://images.example.com/logo.png",
        faviconImage: "https://images.example.com/fav.png",
        metaTitle: "Ana",
        metaDescription: "Walls",
        googleAnalyticsId: "G-ABC123",
        fonts: {
          name: { family: "font-OpenSans", weight: "font-bold", style: "italic" },
          about: { family: "font-Profile_Playfair" },
          link: { style: "not-italic" },
        },
        mallowWallet: "wallet-m",
        mallowUsername: "ana_m",
        dripWallet: "wallet-d",
        dripUsername: "ana_d",
      },
    ]);
  });

  it.each([
    ["url(https://images.example.com/bg.png)", "https://images.example.com/bg.png"],
    ['url("https://images.example.com/bg.png")', "https://images.example.com/bg.png"],
    ["url(false)", ""],
    ["url()", ""],
  ])("takes the address out of the background %s", async (stored, address) => {
    const page = { ...ANA_PAGE, css: { bg: { backgroundColor: "", backgroundImage: stored } } };

    await importPages(moved.db, exportOf({ Profile: { AnaArt: page } }));

    expect(await moved.pages()).toMatchObject([{ backgroundImage: address }]);
  });
});
