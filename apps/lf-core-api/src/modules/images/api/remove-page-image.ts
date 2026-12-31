import { PageImageSlotSchema, RemoveImageBodySchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { AppError } from "#/lib/errors";
import { parseBody } from "#/lib/parse-body";
import type { AppEnv } from "#/types/app-env";

import { removePageImageSvc } from "../handlers";

export default new Hono<AppEnv>().delete("/:pageId/images/:slot", async (c) => {
  const slot = PageImageSlotSchema.safeParse(c.req.param("slot"));
  if (!slot.success) throw new AppError(404, "NOT_FOUND", "Not found");
  const place = { pageId: c.req.param("pageId"), slot: slot.data };
  const { address } = await parseBody(c.req.raw, RemoveImageBodySchema);
  const data = await runEffect(removePageImageSvc(c.get("deps"), place, address));
  return c.json({ data, error: null });
});
