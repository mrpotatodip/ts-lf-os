import { AccountQuerySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { AppError } from "#/lib/errors";
import type { AppEnv } from "#/types/app-env";

import { searchAccountsSvc } from "../handlers";

export default new Hono<AppEnv>().get("/accounts", async (c) => {
  const query = AccountQuerySchema.safeParse(c.req.query());
  if (!query.success) throw new AppError(400, "VALIDATION_ERROR", "Enter a Username");
  const data = await runEffect(searchAccountsSvc(c.get("deps").db, query.data.username));
  return c.json({ data, error: null });
});
