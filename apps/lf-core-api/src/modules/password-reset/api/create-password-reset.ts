import { CreatePasswordResetBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import type { Later } from "#/lib/auth";
import { runEffect } from "#/lib/effect-runner";
import { requireOwnOrigin } from "#/lib/origin";
import { parseBody } from "#/lib/parse-body";
import { limitByIp } from "#/lib/rate-limit";
import type { AppEnv } from "#/types/app-env";

import { requestPasswordResetSvc } from "../handlers";

export default new Hono<AppEnv>().post("/", requireOwnOrigin, limitByIp("reset-request"), async (c) => {
  const { email } = await parseBody(c.req.raw, CreatePasswordResetBodySchema);
  const later: Later = (task) => c.executionCtx.waitUntil(task);
  await runEffect(requestPasswordResetSvc(c.get("deps"), email, later));
  return c.json({ data: { ok: true }, error: null }, 201);
});
