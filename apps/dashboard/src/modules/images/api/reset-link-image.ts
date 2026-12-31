import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

import { resetLinkImageSvc } from "../handlers";

export default new Hono<AppEnv>().delete("/:pageId/links/:linkId/image", async (c) => {
  const { pageId, linkId } = c.req.param();
  const data = await runEffect(resetLinkImageSvc(c.get("deps"), { pageId, linkId }));
  return c.json({ data, error: null });
});
