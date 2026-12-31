import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { EditorImageRemoval } from "../components/editor-image-removal";

const nothing = () => {};

const screen = (image: string | undefined) =>
  renderToStaticMarkup(
    createElement(EditorImageRemoval, {
      image,
      site: "http://website.localhost/Fixture?preview",
      isSaving: false,
      onRemove: nothing,
      onCancel: nothing,
    }),
  );

describe("the screen that removes an avatar or cover image", () => {
  it("shows the picture and asks to Remove it or Cancel", () => {
    const markup = screen("/fixtures/two.png");

    expect(markup).toContain("You are about to remove an image from a multi-image content");
    expect(markup).toContain('src="http://website.localhost/fixtures/two.png"');
    expect(markup).toMatch(/>Remove<\/button>/u);
    expect(markup).toMatch(/>Cancel<\/button>/u);
  });

  it("says the picture is gone when there is none at that place", () => {
    const markup = screen(undefined);

    expect(markup).toContain("The item is no longer available");
    expect(markup).not.toContain("<button");
  });
});
