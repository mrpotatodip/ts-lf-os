import { SignUpBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { AppError } from "#/lib/errors";
import { requireOwnOrigin } from "#/lib/origin";
import { limitByIp } from "#/lib/rate-limit";
import type { AppEnv } from "#/types/app-env";

import { signUpSvc } from "../handlers";

export default new Hono<AppEnv>().post("/", requireOwnOrigin, limitByIp("sign-up"), async (c) => {
  const body = SignUpBodySchema.safeParse(await c.req.json().catch(() => null));
  if (!body.success) {
    throw new AppError(400, "VALIDATION_ERROR", body.error.issues[0]?.message ?? "Fill in every field");
  }
  const data = await runEffect(signUpSvc(c.get("deps"), body.data));
  return c.json({ data, error: null }, 201);
});
