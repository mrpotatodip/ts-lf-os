import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PasswordResetScreenForm } from "../components";

describe("the new password screen", () => {
  it("hides the password as it is typed", () => {
    const markup = renderToStaticMarkup(createElement(PasswordResetScreenForm, { token: "made-up" }));

    expect(markup.match(/<input[^>]*>/gu)).toStrictEqual([expect.stringContaining('type="password"')]);
  });
});
