import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

import { startPageSvc } from "../handlers";

export default new Hono<AppEnv>().post("/", async (c) => {
  const data = await runEffect(startPageSvc(c.get("deps"), c.get("accountId")));
  return c.json({ data, error: null }, 201);
});
