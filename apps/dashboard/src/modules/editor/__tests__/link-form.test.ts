import { describe, expect, it } from "vitest";

import { linkBody, localMoment } from "../utils/link-form";

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  const filled = { size: "2", type: "link", label: "", description: "", url: "", animation: "none", ...fields };
  for (const [name, value] of Object.entries(filled)) data.set(name, value);
  return data;
};

describe("the Link form", () => {
  it("sends what was entered, with the address and colours trimmed", () => {
    const body = linkBody(
      form({
        label: "Fixture",
        description: "Words",
        url: "  https://example.com/a ",
        labelColor: " #e91e63 ",
        animation: "heartbeat",
        hidden: "on",
      }),
    );

    expect(body).toStrictEqual({
      size: 2,
      type: "link",
      label: "Fixture",
      description: "Words",
      url: "https://example.com/a",
      labelColor: "#e91e63",
      descriptionColor: "",
      animation: "heartbeat",
      startsAt: null,
      endsAt: null,
      hidden: true,
    });
  });

  it.each(["popup", "youtube", "featured"])("keeps the %s type", (type) => {
    expect(linkBody(form({ type }))).toMatchObject({ type });
  });

  it("keeps the flash animation", () => {
    expect(linkBody(form({ animation: "flash" }))).toMatchObject({ animation: "flash" });
  });

  it("keeps a schedule's moment through the creator's local time", () => {
    const shown = localMoment("2030-03-04T05:06:00.000Z");

    expect(shown).toMatch(/^2030-03-0[345]T\d{2}:\d{2}$/);
    expect(linkBody(form({ startsAt: shown }))).toMatchObject({ startsAt: "2030-03-04T05:06:00.000Z", endsAt: null });
  });

  it("draws a section heading at its one size", () => {
    expect(linkBody(form({ type: "section", size: "2" }))).toMatchObject({ size: 401 });
  });
});
