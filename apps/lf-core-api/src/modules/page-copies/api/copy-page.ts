import { CopyPageBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { parseBody } from "#/lib/parse-body";
import type { AppEnv } from "#/types/app-env";

import { copyPageSvc } from "../handlers";

export default new Hono<AppEnv>().post("/:pageId/copies", async (c) => {
  const { username } = await parseBody(c.req.raw, CopyPageBodySchema);
  const data = await runEffect(copyPageSvc(c.get("deps"), c.req.param("pageId"), username));
  return c.json({ data, error: null }, 201);
});
