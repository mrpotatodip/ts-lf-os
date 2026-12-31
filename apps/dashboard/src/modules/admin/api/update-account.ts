import { UpdateAccountBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { AppError } from "#/lib/errors";
import type { AppEnv } from "#/types/app-env";

import { changeProSvc } from "../handlers";

export default new Hono<AppEnv>().patch("/accounts/:id", async (c) => {
  const body = UpdateAccountBodySchema.safeParse(await c.req.json().catch(() => null));
  if (!body.success) throw new AppError(400, "VALIDATION_ERROR", "Choose what to change");
  const data = await runEffect(changeProSvc(c.get("deps").db, c.req.param("id"), body.data));
  return c.json({ data, error: null });
});
