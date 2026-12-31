import { createMiddleware } from "hono/factory";

import { AppError } from "#/lib/errors";
import type { AppEnv } from "#/types/app-env";

// -----
// The website shares the dashboard's site, so the browser sends the session
// cookie with a request the website's pages make. Only the dashboard's own
// origin may change anything.
// -----
export const requireOwnOrigin = createMiddleware<AppEnv>(async (c, next) => {
  const reads = c.req.method === "GET" || c.req.method === "HEAD";
  const own = new URL(c.get("deps").auth.url).origin;
  if (!reads && c.req.header("origin") !== own) {
    throw new AppError(403, "FOREIGN_ORIGIN", "This request came from another site");
  }
  await next();
});
