import { PageImageSlotSchema } from "@repo/contracts";
import { Hono } from "hono";

import { runEffect } from "#/lib/effect-runner";
import { AppError } from "#/lib/errors";
import type { AppEnv } from "#/types/app-env";

import { addPageImageSvc } from "../handlers";
import imageBodyLimit from "./image-body-limit";

export default new Hono<AppEnv>().post("/:pageId/images/:slot", imageBodyLimit, async (c) => {
  const slot = PageImageSlotSchema.safeParse(c.req.param("slot"));
  if (!slot.success) throw new AppError(404, "NOT_FOUND", "Not found");
  const address = { pageId: c.req.param("pageId"), slot: slot.data };
  const data = await runEffect(addPageImageSvc(c.get("deps"), address, await c.req.arrayBuffer()));
  return c.json({ data, error: null }, 201);
});
