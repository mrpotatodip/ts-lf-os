import type { PageDesign } from "@repo/contracts";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { EditorDesignPanel } from "../components/editor-design-panel";

const appFont = { family: "", weight: "", style: "" } as const;

const design: PageDesign = {
  displayName: "Fixture",
  about: "",
  tags: "",
  theme: "light",
  screen: "live",
  backgroundColor: "",
  backgroundImage: "",
  mallowUsername: "",
  mallowWallet: "",
  dripUsername: "",
  dripWallet: "",
  metaTitle: "",
  metaDescription: "",
  googleAnalyticsId: "",
  fonts: { name: appFont, about: appFont, link: appFont },
  logoImage: "",
  faviconImage: "",
  isPro: false,
};
const page = { id: "made-up", username: "Fixture", previewUrl: "http://website.localhost/Fixture?preview" };

const SECTIONS = ["logo", "favicon", "meta", "fontName", "fontAbout", "fontLink", "analytics"] as const;

const screen = (section: (typeof SECTIONS)[number], isPro: boolean) =>
  renderToStaticMarkup(createElement(EditorDesignPanel, { section, page, design: { ...design, isPro } }));

describe("a Pro screen", () => {
  it.each(SECTIONS)("says it is Pro only to a creator without Pro: %s", (section) => {
    const markup = screen(section, false);

    expect(markup).toContain("Pro Account</a> to use this feature.");
    expect(markup).not.toMatch(/<(input|select)/u);
  });

  it.each(SECTIONS)("takes input from a Pro creator: %s", (section) => {
    const markup = screen(section, true);

    expect(markup).not.toContain("to use this feature");
    expect(markup).toMatch(/<(input|select)/u);
  });
});
