import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { EditorAddPageForm } from "../components/editor-add-page-form";

const page = { id: "made-up", username: "Fixture", previewUrl: "http://website.localhost/Fixture?preview" };

const side = { id: "made-up-side", username: "Side", previewUrl: "http://website.localhost/Side?preview" };

const screen = (isPro: boolean) =>
  renderToStaticMarkup(createElement(EditorAddPageForm, { pages: [page, side], isPro }));

describe("the screen that adds a Page", () => {
  it("says it is Pro only to a creator without Pro", () => {
    expect(screen(false)).toContain("Pro Account</a> to use this feature.");
    expect(screen(false)).not.toContain("<input");
  });

  it("asks a Pro creator for the Username of a copy of the primary Page, listed first", () => {
    const markup = screen(true);

    expect(markup).toContain("copy of Fixture");
    expect(markup).toContain('name="username"');
  });
});
