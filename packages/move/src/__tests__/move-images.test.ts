import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { z } from "zod";

import { copyImages, estimateImages, importPages } from "../index.ts";
import { exportOf, type Moved, openMoved } from "./sample-export.ts";
import { addressOf, openStorage, png, PNG } from "./sample-storage.ts";

let moved: Moved;

beforeEach(async () => {
  moved = await openMoved();
});

afterEach(async () => {
  await moved.close();
});

const onDb = <Result>(run: (db: Moved["db"]) => Promise<Result>) => run(moved.db);

const AVATAR = "AnaArt/AnaArt-avatar.png";

const fileNamed = (name: string) => `AnaArt/AnaArt-${name}.png`;

const movedTo = (pageId: string, slot: string) =>
  expect.stringMatching(new RegExp(`^/-/images/pages/${pageId}/${slot}-`));

const importAna = (fields: { [name: string]: z.core.util.JSONType }) =>
  importPages(moved.db, exportOf({ Profile: { AnaArt: { uid: "uid-ana", ...fields } } }));

const storedPage = async () => {
  const [page] = await moved.pages();
  if (!page) throw new Error("No Page");
  return page;
};

describe("the image move", () => {
  it("copies an image to its Page and rewrites the address", async () => {
    await importAna({ avatar: { image: addressOf(AVATAR) } });
    const storage = openStorage({ [AVATAR]: png() });

    const report = await copyImages(onDb, storage.source, storage.target);

    const page = await storedPage();
    const [key = ""] = [...storage.stored.keys()];
    expect(key).toMatch(new RegExp(`^pages/${page.id}/avatar-[\\da-f-]{36}-[\\da-f]{12}\\.png$`));
    expect(storage.stored.get(key)).toStrictEqual({ bytes: [...PNG, 0], contentType: "image/png" });
    expect(page.avatarImages).toStrictEqual([`/-/images/${key}`]);
    expect(report).toMatchObject({ copied: 1, rewritten: 1, missing: [], firebaseAddresses: [], failures: [] });
  });

  it("rewrites every column that holds an image address, and copies a shared file once", async () => {
    const paths = ["cover_1", "cover_2", "background", "logo", "favicon", "abc1234", "abc1234_2"].map(fileNamed);
    const [cover1 = "", cover2 = "", background = "", logo = "", favicon = "", linkImage = "", linkImage2 = ""] =
      paths.map(addressOf);
    await importAna({
      cover: { images: [cover1, cover2] },
      css: { bg: { backgroundColor: "", backgroundImage: background } },
      logo: { image: logo },
      favicon: { image: favicon },
      links: [{ label: "A", image: linkImage, images: [linkImage2, "/default/default.png", linkImage] }],
    });
    const storage = openStorage(Object.fromEntries(paths.map((path, index) => [path, png(index)])));

    const report = await copyImages(onDb, storage.source, storage.target);

    const page = await storedPage();
    const [link] = await moved.links();
    expect(page).toMatchObject({
      coverImages: [movedTo(page.id, "cover"), movedTo(page.id, "cover")],
      backgroundImage: movedTo(page.id, "background"),
      logoImage: movedTo(page.id, "logo"),
      faviconImage: movedTo(page.id, "favicon"),
    });
    expect(link).toMatchObject({
      image: movedTo(page.id, "link"),
      images: [movedTo(page.id, "link"), "/default/default.png", link?.image],
    });
    expect(report).toMatchObject({ copied: 7, rewritten: 8, firebaseAddresses: [] });
  });

  it("reports a missing file and every address still pointing at Firebase", async () => {
    const gone = addressOf(fileNamed("logo"));
    const elsewhere = "https://firebasestorage.googleapis.com/v0/b/another-bucket/o/x.png?alt=media";
    await importAna({ logo: { image: gone }, links: [{ label: "A", link: elsewhere }] });
    const storage = openStorage({});

    const report = await copyImages(onDb, storage.source, storage.target);

    expect(report.missing).toStrictEqual([{ username: "AnaArt", field: "logo", file: fileNamed("logo") }]);
    expect(report.firebaseAddresses).toStrictEqual([
      { username: "AnaArt", field: "logo", address: gone },
      { username: "AnaArt", field: "Link 1 address", address: elsewhere },
    ]);
    expect((await storedPage()).logoImage).toBe(gone);
  });
});

const keyStartingWith = (keys: Iterable<string>, start: string) => [...keys].filter((key) => key.startsWith(start));

describe("the files that are copied", () => {
  it("copies only what a Page or a Link still shows", async () => {
    const linked = fileNamed("abc1234");
    await importAna({ avatar: { image: addressOf(AVATAR) }, links: [{ label: "A", link: addressOf(linked) }] });
    const storage = openStorage({ [AVATAR]: png(1), [fileNamed("cover_1")]: png(2), [linked]: png(3) });

    const report = await copyImages(onDb, storage.source, storage.target);

    expect(storage.reads).toStrictEqual([AVATAR]);
    expect(storage.stored.size).toBe(1);
    expect(report).toMatchObject({ copied: 1, skipped: [], failures: [] });
  });

  it("puts a shared file under the Page its folder names, else under the first Page showing it", async () => {
    const renamed = "OldName/OldName-logo.png";
    const extra = { uid: "uid-ana", avatar: { image: addressOf(AVATAR) }, logo: { image: addressOf(renamed) } };
    await importPages(
      moved.db,
      exportOf({ Profile: { AnaArt: { uid: "uid-ana", avatar: { image: addressOf(AVATAR) } }, Aaa: extra } }),
    );
    const storage = openStorage({ [AVATAR]: png(1), [renamed]: png(2) });

    await copyImages(onDb, storage.source, storage.target);

    const [first, second] = await moved.pages();
    const [owner, other] = first?.username === "AnaArt" ? [first, second] : [second, first];
    expect(keyStartingWith(storage.stored.keys(), `pages/${owner?.id}/avatar-`)).toHaveLength(1);
    expect(keyStartingWith(storage.stored.keys(), `pages/${other?.id}/logo-`)).toHaveLength(1);
    expect(other?.avatarImages).toStrictEqual(owner?.avatarImages);
  });

  it.each([
    ["an SVG", fileNamed("logo"), { bytes: [0x3c, 0x73], contentType: "image/svg+xml" }, "Not an image"],
    ["a file that lies about its type", fileNamed("logo"), { bytes: [1, 2], contentType: "image/png" }, "Not an image"],
  ])("leaves out %s and says why", async (_case, path, file, reason) => {
    await importAna({ logo: { image: addressOf(path) } });
    const storage = openStorage({ [path]: file });

    const report = await copyImages(onDb, storage.source, storage.target);

    expect(storage.stored.size).toBe(0);
    expect([...report.skipped, ...report.failures]).toStrictEqual([{ file: path, reason }]);
  });

  it.each([
    ["a short download", "The download was incomplete"],
    ["a refused upload", "Could not store the file"],
  ])("leaves the address after %s", async (_case, reason) => {
    await importAna({ avatar: { image: addressOf(AVATAR) } });
    const storage = openStorage({ [AVATAR]: png() });
    const source = { ...storage.source, read: async () => new Uint8Array(PNG) };
    const full = { ...storage.target, put: () => Promise.reject(new Error("Full")) };

    const report = reason.includes("download")
      ? await copyImages(onDb, source, storage.target)
      : await copyImages(onDb, storage.source, full);

    expect(report.failures).toStrictEqual([{ file: AVATAR, reason }]);
    expect((await storedPage()).avatarImages).toStrictEqual([addressOf(AVATAR)]);
  });
});

const GIB = 1024 ** 3;

describe("the estimate before a copy", () => {
  it("prices what is left to download, and downloads, stores and rewrites nothing", async () => {
    await importAna({ avatar: { image: addressOf(AVATAR) }, logo: { image: addressOf(fileNamed("logo")) } });
    const storage = openStorage({ [AVATAR]: png() });
    const sized = (path: string, gib: number) => ({ path, bytes: gib * GIB, contentType: "", fingerprint: path });
    const source = { ...storage.source, list: async () => [sized(AVATAR, 60), sized(fileNamed("cover_1"), 25)] };

    const report = await estimateImages(onDb, source, storage.target);

    expect(report).toStrictEqual({
      files: { count: 2, bytes: 91_268_055_040 },
      toDownload: { count: 1, bytes: 64_424_509_440 },
      shownByNoPage: { count: 1, bytes: 26_843_545_600 },
      alreadyCopied: 0,
      egressUsd: 7.2,
      missing: [{ username: "AnaArt", field: "logo", file: fileNamed("logo") }],
      skipped: [],
    });
    expect([storage.reads, [...storage.stored.keys()]]).toStrictEqual([[], []]);
    expect((await storedPage()).avatarImages).toStrictEqual([addressOf(AVATAR)]);
  });
});

const LOGO = fileNamed("logo");

const both = { avatar: { image: addressOf(AVATAR) }, logo: { image: addressOf(LOGO) } };

const movedOnce = async () => {
  await importAna(both);
  const storage = openStorage({ [AVATAR]: png(1), [LOGO]: png(2) });
  await copyImages(onDb, storage.source, storage.target);
  storage.reads.length = 0;
  return storage;
};

describe("moving the images again", () => {
  it("downloads nothing when nothing changed, also after the Pages move ran again", async () => {
    const storage = await movedOnce();
    const before = await storedPage();
    await importAna(both);

    const report = await copyImages(onDb, storage.source, storage.target);

    expect(storage.reads).toStrictEqual([]);
    expect(await storedPage()).toStrictEqual(before);
    expect(report).toMatchObject({ copied: 0, alreadyCopied: 2, rewritten: 2 });
  });

  it("copies a changed file under a new key and points the Page at it", async () => {
    const storage = await movedOnce();
    const before = await storedPage();
    storage.files[LOGO] = png(3);

    const report = await copyImages(onDb, storage.source, storage.target);

    const after = await storedPage();
    expect(storage.reads).toStrictEqual([LOGO]);
    expect(after.logoImage).not.toBe(before.logoImage);
    expect(storage.stored.get(after.logoImage.replace("/-/images/", ""))?.bytes).toStrictEqual([...PNG, 3]);
    expect(after.avatarImages).toStrictEqual(before.avatarImages);
    expect(report).toMatchObject({ copied: 1, alreadyCopied: 1, rewritten: 1 });
  });

  it("goes on past a failed download, reports it, and copies only that file next time", async () => {
    await importAna(both);
    const storage = openStorage({ [AVATAR]: png(1), [LOGO]: png(2) });
    storage.broken.add(LOGO);

    const first = await copyImages(onDb, storage.source, storage.target);

    expect(first).toMatchObject({ copied: 1, failures: [{ file: LOGO, reason: "Could not read the file" }] });
    expect((await storedPage()).logoImage).toBe(addressOf(LOGO));
    storage.broken.clear();
    storage.reads.length = 0;

    const second = await copyImages(onDb, storage.source, storage.target);

    expect(storage.reads).toStrictEqual([LOGO]);
    expect(second).toMatchObject({ copied: 1, alreadyCopied: 1, failures: [], firebaseAddresses: [] });
  });
});
