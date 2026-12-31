import { OrderLinksBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { parseBody } from "#/lib/parse-body";
import type { AppEnv } from "#/types/app-env";

import { orderLinksSvc } from "../handlers";

export default new Hono<AppEnv>().patch("/:pageId/links", async (c) => {
  const { order } = await parseBody(c.req.raw, OrderLinksBodySchema);
  const data = await runEffect(orderLinksSvc(c.get("deps"), c.req.param("pageId"), order));
  return c.json({ data, error: null });
});
