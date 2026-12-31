import { BrandSlotSchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { AppError } from "#/lib/errors";
import type { AppEnv } from "#/types/app-env";

import { removeBrandImageSvc } from "../handlers";

export default new Hono<AppEnv>().delete("/:pageId/brand/:slot", async (c) => {
  const slot = BrandSlotSchema.safeParse(c.req.param("slot"));
  if (!slot.success) throw new AppError(404, "NOT_FOUND", "Not found");
  const place = { pageId: c.req.param("pageId"), slot: slot.data };
  const data = await runEffect(removeBrandImageSvc(c.get("deps"), place));
  return c.json({ data, error: null });
});
