import { createMiddleware } from "hono/factory";

import { authOn } from "#/lib/auth";
import { AppError } from "#/lib/errors";
import type { AppEnv } from "#/types/app-env";

export const requireAccount = createMiddleware<AppEnv>(async (c, next) => {
  const { db, auth } = c.get("deps");
  const current = await db((open) =>
    authOn(open, auth).api.getSession({ headers: c.req.raw.headers, query: { disableRefresh: true } }),
  );
  if (!current) throw new AppError(401, "NOT_SIGNED_IN", "You are not signed in");
  c.set("accountId", current.user.id);
  await next();
});
