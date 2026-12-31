import { CreateInviteCodeBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { AppError } from "#/lib/errors";
import type { AppEnv } from "#/types/app-env";

import { issueInviteCodeSvc } from "../handlers";

export default new Hono<AppEnv>().post("/invite-codes", async (c) => {
  const body = CreateInviteCodeBodySchema.safeParse(await c.req.json().catch(() => null));
  if (!body.success) throw new AppError(400, "VALIDATION_ERROR", "Choose an Account");
  const data = await runEffect(issueInviteCodeSvc(c.get("deps").db, body.data.accountId));
  return c.json({ data, error: null }, 201);
});
