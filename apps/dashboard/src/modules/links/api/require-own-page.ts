import { createMiddleware } from "hono/factory";

import { runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

import { checkOwnPageSvc } from "../handlers";

export default createMiddleware<AppEnv, "/:pageId/*">(async (c, next) => {
  await runEffect(checkOwnPageSvc(c.get("deps"), c.get("accountId"), c.req.param("pageId")));
  await next();
});
