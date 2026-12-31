import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

import { listPagesSvc } from "../handlers";

export default new Hono<AppEnv>().get("/", async (c) => {
  const data = await runEffect(listPagesSvc(c.get("deps"), c.get("accountId")));
  return c.json({ data, error: null });
});
