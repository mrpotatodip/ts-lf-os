import { VerifyEmailBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { AppError } from "#/lib/errors";
import { requireOwnOrigin } from "#/lib/origin";
import type { AppEnv } from "#/types/app-env";

import { NOT_VERIFIED, verifyEmailSvc } from "../handlers";

export default new Hono<AppEnv>().post("/", requireOwnOrigin, async (c) => {
  const body = VerifyEmailBodySchema.safeParse(await c.req.json().catch(() => null));
  if (!body.success) throw new AppError(NOT_VERIFIED.status, NOT_VERIFIED.code, NOT_VERIFIED.message);
  const { db, auth } = c.get("deps");
  await runEffect(verifyEmailSvc(db, auth, body.data.token));
  return c.json({ data: { ok: true }, error: null }, 201);
});
