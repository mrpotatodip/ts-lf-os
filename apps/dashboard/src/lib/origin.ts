import { createMiddleware } from "hono/factory";

import { AppError } from "#/lib/errors";
import type { AppEnv } from "#/types/app-env";

// -----
// The website shares the dashboard's site, so its requests carry the session
// cookie. Only the dashboard's own origin may change anything.
// -----
export const requireOwnOrigin = createMiddleware<AppEnv>(async (c, next) => {
  const isChange = c.req.method !== "GET";
  if (isChange && c.req.header("origin") !== new URL(c.get("deps").auth.url).origin) {
    throw new AppError(403, "FOREIGN_ORIGIN", "This request came from another site");
  }
  await next();
});
