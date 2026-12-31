import { beforeEach, describe, expect, it } from "vitest";

import { choosePage } from "../utils/chosen-page";

const pages = [
  { id: "main", username: "Fixture", previewUrl: "http://website.localhost/Fixture?preview" },
  { id: "side", username: "Side", previewUrl: "http://website.localhost/Side?preview" },
];

const saved = new Map<string, string>();
const store = {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => saved.set(key, value),
};

const chosen = (asked?: string) => choosePage(pages, asked, store)?.id;

describe("the Page being edited", () => {
  beforeEach(() => saved.clear());

  it("is the primary one, listed first, until another is chosen", () => {
    expect(chosen()).toBe("main");
  });

  it("stays the chosen one on a later visit", () => {
    chosen("side");

    expect(chosen()).toBe("side");
  });

  it("goes back to the primary one when the remembered Page is not the Account's", () => {
    saved.set("activeProfile", "another-account-page");

    expect(chosen()).toBe("main");
  });
});
