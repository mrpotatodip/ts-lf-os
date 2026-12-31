import { CreateLinkBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

import { createLinkSvc } from "../handlers";
import { parseBody } from "./parse-body";

export default new Hono<AppEnv>().post("/:pageId/links", async (c) => {
  const body = await parseBody(c.req.raw, CreateLinkBodySchema);
  const data = await runEffect(createLinkSvc(c.get("deps"), c.req.param("pageId"), body));
  return c.json({ data, error: null }, 201);
});
