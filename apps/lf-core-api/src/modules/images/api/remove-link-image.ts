import { RemoveImageBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { parseBody } from "#/lib/parse-body";
import type { AppEnv } from "#/types/app-env";

import { removeLinkImageSvc } from "../handlers";

export default new Hono<AppEnv>().delete("/:pageId/links/:linkId/images", async (c) => {
  const { pageId, linkId } = c.req.param();
  const { address } = await parseBody(c.req.raw, RemoveImageBodySchema);
  const data = await runEffect(removeLinkImageSvc(c.get("deps"), { pageId, linkId }, address));
  return c.json({ data, error: null });
});
