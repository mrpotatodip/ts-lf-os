import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

import { setBackgroundImageSvc } from "../handlers";
import imageBodyLimit from "./image-body-limit";

export default new Hono<AppEnv>().put("/:pageId/background", imageBodyLimit, async (c) => {
  const bytes = await c.req.arrayBuffer();
  const data = await runEffect(setBackgroundImageSvc(c.get("deps"), c.req.param("pageId"), bytes));
  return c.json({ data, error: null });
});
