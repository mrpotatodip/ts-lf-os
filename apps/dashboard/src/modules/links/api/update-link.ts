import { UpdateLinkBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { parseBody } from "#/lib/parse-body";
import type { AppEnv } from "#/types/app-env";

import { updateLinkSvc } from "../handlers";

export default new Hono<AppEnv>().patch("/:pageId/links/:linkId", async (c) => {
  const body = await parseBody(c.req.raw, UpdateLinkBodySchema);
  const { pageId, linkId } = c.req.param();
  const data = await runEffect(updateLinkSvc(c.get("deps"), { pageId, linkId }, body));
  return c.json({ data, error: null });
});
