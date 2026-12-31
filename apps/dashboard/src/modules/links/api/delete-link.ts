import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

import { deleteLinkSvc } from "../handlers";

export default new Hono<AppEnv>().delete("/:pageId/links/:linkId", async (c) => {
  const { pageId, linkId } = c.req.param();
  await runEffect(deleteLinkSvc(c.get("deps"), { pageId, linkId }));
  return c.json({ data: { ok: true }, error: null });
});
