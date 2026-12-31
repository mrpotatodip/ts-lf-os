import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

import { forwardToAuthSvc } from "../handlers";

export default new Hono<AppEnv>().delete("/", async (c) => {
  const call = { path: "sign-out", request: c.req.raw, body: "{}" } as const;
  const { cookies } = await runEffect(forwardToAuthSvc(c.get("deps"), call));
  for (const cookie of cookies) c.header("set-cookie", cookie, { append: true });
  return c.json({ data: { ok: true }, error: null });
});
