import { UpdateDesignBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { parseBody } from "#/lib/parse-body";
import type { AppEnv } from "#/types/app-env";

import { updateDesignSvc } from "../handlers";

export default new Hono<AppEnv>().patch("/:pageId/design", async (c) => {
  const body = await parseBody(c.req.raw, UpdateDesignBodySchema);
  const data = await runEffect(updateDesignSvc(c.get("deps"), c.req.param("pageId"), body));
  return c.json({ data, error: null });
});
