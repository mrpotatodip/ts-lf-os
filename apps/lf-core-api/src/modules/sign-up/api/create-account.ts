import { SignUpBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { requireOwnOrigin } from "#/lib/origin";
import { parseBody } from "#/lib/parse-body";
import { limitByIp } from "#/lib/rate-limit";
import type { AppEnv } from "#/types/app-env";

import { signUpSvc } from "../handlers";

export default new Hono<AppEnv>().post("/", requireOwnOrigin, limitByIp("sign-up"), async (c) => {
  const body = await parseBody(c.req.raw, SignUpBodySchema);
  const data = await runEffect(signUpSvc(c.get("deps"), body));
  return c.json({ data, error: null }, 201);
});
