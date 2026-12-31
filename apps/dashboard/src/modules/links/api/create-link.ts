import { CreateLinkBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { parseBody } from "#/lib/parse-body";
import type { AppEnv } from "#/types/app-env";

import { createLinkSvc } from "../handlers";

export default new Hono<AppEnv>().post("/:pageId/links", async (c) => {
  const body = await parseBody(c.req.raw, CreateLinkBodySchema);
  const data = await runEffect(createLinkSvc(c.get("deps"), c.req.param("pageId"), body));
  return c.json({ data, error: null }, 201);
});
