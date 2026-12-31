import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

import { listPageImagesSvc } from "../handlers";

export default new Hono<AppEnv>().get("/:pageId/images", async (c) => {
  const data = await runEffect(listPageImagesSvc(c.get("deps"), c.req.param("pageId")));
  return c.json({ data, error: null });
});
