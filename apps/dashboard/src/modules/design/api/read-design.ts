import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

import { readDesignSvc } from "../handlers";

export default new Hono<AppEnv>().get("/:pageId/design", async (c) => {
  const data = await runEffect(readDesignSvc(c.get("deps"), c.req.param("pageId")));
  return c.json({ data, error: null });
});
