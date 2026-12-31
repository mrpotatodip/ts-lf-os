import { describe, expect, it } from "vitest";

import { getRouter } from "#/router";

const router = getRouter();

const screenAt = (path: string) =>
  router
    .matchRoutes(path, {})
    .at(-1)
    ?.fullPath.replace(/(?<=.)\/$/u, "");

describe("the dashboard's addresses", () => {
  it.each([
    "/db",
    "/db/page",
    "/db/pro",
    "/db/web3",
    "/db/admin",
    "/db/preview",
    "/db/content",
    "/db/page/about-me",
    "/db/page/upload-avatar",
    "/db/page/upload-cover",
    "/db/page/delete-avatar-multi",
    "/db/page/delete-cover-multi",
    "/db/pro/add-profile",
    "/db/admin/admin-search",
    "/verify-account-action-page",
  ])("has a screen at %s", (path) => {
    expect(screenAt(path)).toBe(path);
  });

  it.each(["settings", "graphics", "graphics-multi", "delete", "delete-multi"])(
    "has a screen that does %s to a Link",
    (action) => {
      expect(screenAt(`/db/content/${action}/made-up`)).toBe("/db/content/$action/$linkId");
    },
  );
});
