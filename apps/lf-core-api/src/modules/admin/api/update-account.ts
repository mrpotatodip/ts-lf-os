import { UpdateAccountBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { parseBody } from "#/lib/parse-body";
import type { AppEnv } from "#/types/app-env";

import { changeProSvc } from "../handlers";

export default new Hono<AppEnv>().patch("/accounts/:id", async (c) => {
  const body = await parseBody(c.req.raw, UpdateAccountBodySchema, "Choose what to change");
  const data = await runEffect(changeProSvc(c.get("deps").db, c.req.param("id"), body));
  return c.json({ data, error: null });
});
