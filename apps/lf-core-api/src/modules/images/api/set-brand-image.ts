import { BrandSlotSchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { AppError } from "#/lib/errors";
import type { AppEnv } from "#/types/app-env";

import { setBrandImageSvc } from "../handlers";
import imageBodyLimit from "./image-body-limit";

export default new Hono<AppEnv>().put("/:pageId/brand/:slot", imageBodyLimit, async (c) => {
  const slot = BrandSlotSchema.safeParse(c.req.param("slot"));
  if (!slot.success) throw new AppError(404, "NOT_FOUND", "Not found");
  const place = { pageId: c.req.param("pageId"), slot: slot.data };
  const data = await runEffect(setBrandImageSvc(c.get("deps"), place, await c.req.arrayBuffer()));
  return c.json({ data, error: null });
});
