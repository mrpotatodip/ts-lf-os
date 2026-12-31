import { UpdatePasswordResetBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { requireOwnOrigin } from "#/lib/origin";
import { parseBody } from "#/lib/parse-body";
import { limitByIp } from "#/lib/rate-limit";
import type { AppEnv } from "#/types/app-env";

import { resetPasswordSvc } from "../handlers";

export default new Hono<AppEnv>().patch("/", requireOwnOrigin, limitByIp("reset-attempt"), async (c) => {
  const body = await parseBody(c.req.raw, UpdatePasswordResetBodySchema);
  await runEffect(resetPasswordSvc(c.get("deps"), body));
  return c.json({ data: { ok: true }, error: null });
});
