import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

import { removeBackgroundImageSvc } from "../handlers";

export default new Hono<AppEnv>().delete("/:pageId/background", async (c) => {
  const data = await runEffect(removeBackgroundImageSvc(c.get("deps"), c.req.param("pageId")));
  return c.json({ data, error: null });
});
