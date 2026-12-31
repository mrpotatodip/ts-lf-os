import { SessionSchema } from "@repo/contracts";
import { Hono } from "hono";
import { z } from "zod";

import { runEffect } from "#/lib/effect-runner";
import { AppError } from "#/lib/errors";
import type { AppEnv } from "#/types/app-env";

import { forwardToAuthSvc } from "../handlers";

const CurrentSchema = z.object({ user: SessionSchema }).nullable();

export default new Hono<AppEnv>().get("/", async (c) => {
  const call = { path: "get-session", request: c.req.raw } as const;
  const { payload, cookies } = await runEffect(forwardToAuthSvc(c.get("deps"), call));
  for (const cookie of cookies) c.header("set-cookie", cookie, { append: true });
  const current = CurrentSchema.parse(payload);
  if (!current) throw new AppError(401, "NOT_SIGNED_IN", "You are not signed in");
  return c.json({ data: current.user, error: null });
});
