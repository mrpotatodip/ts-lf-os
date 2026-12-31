import { describe, expect, it } from "vitest";

import { buildWorker } from "#/app";

const API = {
  fetch: async (request: Request) =>
    Response.json(
      {
        method: request.method,
        url: request.url,
        origin: request.headers.get("origin"),
        cookie: request.headers.get("cookie"),
        address: request.headers.get("cf-connecting-ip"),
        body: await request.text(),
      },
      { status: 201, headers: { "set-cookie": "session=new" } },
    ),
};

const worker = buildWorker(() => new Response("screen"));

describe("the dashboard Worker", () => {
  it.each(["/api", "/api/pages/1/links?after=2"])("passes %s to the API and answers as the API does", async (path) => {
    const response = await worker(
      new Request(`http://localhost${path}`, {
        method: "PATCH",
        headers: { origin: "http://localhost", cookie: "session=old", "cf-connecting-ip": "203.0.113.7" },
        body: "title=New",
      }),
      { API },
    );

    expect(response.status).toBe(201);
    expect(response.headers.get("set-cookie")).toBe("session=new");
    expect(await response.json()).toEqual({
      method: "PATCH",
      url: `http://localhost${path}`,
      origin: "http://localhost",
      cookie: "session=old",
      address: "203.0.113.7",
      body: "title=New",
    });
  });

  it.each(["/", "/db/page", "/apis", "/someone"])("renders %s itself", async (path) => {
    const response = await worker(new Request(`http://localhost${path}`), { API });

    expect(await response.text()).toBe("screen");
  });
});
