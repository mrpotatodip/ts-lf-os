import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

import { listLinksSvc } from "../handlers";

export default new Hono<AppEnv>().get("/:pageId/links", async (c) => {
  const data = await runEffect(listLinksSvc(c.get("deps"), c.req.param("pageId")));
  return c.json({ data, error: null });
});
