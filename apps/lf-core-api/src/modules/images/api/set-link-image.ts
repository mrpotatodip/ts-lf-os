import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

import { setLinkImageSvc } from "../handlers";
import imageBodyLimit from "./image-body-limit";

export default new Hono<AppEnv>().put("/:pageId/links/:linkId/image", imageBodyLimit, async (c) => {
  const { pageId, linkId } = c.req.param();
  const data = await runEffect(setLinkImageSvc(c.get("deps"), { pageId, linkId }, await c.req.arrayBuffer()));
  return c.json({ data, error: null });
});
