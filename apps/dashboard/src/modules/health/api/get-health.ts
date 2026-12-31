import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

import { readHealthSvc } from "../handlers";

export default new Hono<AppEnv>().get("/", async (c) => {
  const data = await runEffect(readHealthSvc(c.get("deps").db));
  return c.json({ data, error: null });
});
