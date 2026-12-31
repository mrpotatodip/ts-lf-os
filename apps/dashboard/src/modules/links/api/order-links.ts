import { OrderLinksBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import type { AppEnv } from "#/types/app-env";

import { orderLinksSvc } from "../handlers";
import { parseBody } from "./parse-body";

export default new Hono<AppEnv>().patch("/:pageId/links", async (c) => {
  const { order } = await parseBody(c.req.raw, OrderLinksBodySchema);
  const data = await runEffect(orderLinksSvc(c.get("deps"), c.req.param("pageId"), order));
  return c.json({ data, error: null });
});
