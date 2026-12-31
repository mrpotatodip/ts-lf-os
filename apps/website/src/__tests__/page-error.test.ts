import { describe, expect, it } from "vitest";

import { buildWorker } from "#/app";
import { renderPage } from "#/lib/render-page";

const env = { HYPERDRIVE: { connectionString: "unused" } };
const db = () => Promise.reject(new Error("the database is down"));

describe("GET /{username} when the Page cannot be read", () => {
  it("shows the error screen, without the reason", async () => {
    const response = await buildWorker(renderPage, () => ({ db }))(new Request("http://localhost/AdaFixture"), env);
    const html = await response.text();

    expect(response.status).toBe(500);
    expect(html).toContain("Oops");
    expect(html).toContain("Something went wrong with the requested page.");
    expect(html).toContain("Return to Home");
    expect(html).not.toContain("the database is down");
  });
});
