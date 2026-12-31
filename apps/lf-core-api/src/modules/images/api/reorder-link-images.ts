import { OrderImagesBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { parseBody } from "#/lib/parse-body";
import type { AppEnv } from "#/types/app-env";

import { reorderLinkImagesSvc } from "../handlers";

export default new Hono<AppEnv>().patch("/:pageId/links/:linkId/images", async (c) => {
  const { pageId, linkId } = c.req.param();
  const { order } = await parseBody(c.req.raw, OrderImagesBodySchema);
  const data = await runEffect(reorderLinkImagesSvc(c.get("deps"), { pageId, linkId }, order));
  return c.json({ data, error: null });
});
