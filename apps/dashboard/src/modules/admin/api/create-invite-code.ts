import { CreateInviteCodeBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { parseBody } from "#/lib/parse-body";
import type { AppEnv } from "#/types/app-env";

import { issueInviteCodeSvc } from "../handlers";

export default new Hono<AppEnv>().post("/invite-codes", async (c) => {
  const { accountId } = await parseBody(c.req.raw, CreateInviteCodeBodySchema, "Choose an Account");
  const data = await runEffect(issueInviteCodeSvc(c.get("deps").db, accountId));
  return c.json({ data, error: null }, 201);
});
