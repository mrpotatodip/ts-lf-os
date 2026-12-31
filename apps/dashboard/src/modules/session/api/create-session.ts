import { CreateSessionBodySchema, SessionSchema } from "@repo/contracts";
import { Hono } from "hono";
import { z } from "zod";

import { runEffect } from "#/lib/effect-runner";
import { AppError } from "#/lib/errors";
import type { AppEnv } from "#/types/app-env";

import { forwardToAuthSvc } from "../handlers";

const SignedInSchema = z.object({ user: SessionSchema });

export default new Hono<AppEnv>().post("/", async (c) => {
  const body = CreateSessionBodySchema.safeParse(await c.req.json().catch(() => null));
  if (!body.success) throw new AppError(400, "VALIDATION_ERROR", "Enter your email and password");
  const call = { path: "sign-in/email", request: c.req.raw, body: JSON.stringify(body.data) } as const;
  const { payload, cookies } = await runEffect(forwardToAuthSvc(c.get("deps"), call));
  for (const cookie of cookies) c.header("set-cookie", cookie, { append: true });
  return c.json({ data: SignedInSchema.parse(payload).user, error: null }, 201);
});
