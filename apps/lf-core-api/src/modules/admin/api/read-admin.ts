import { Hono } from "hono";

import type { AppEnv } from "#/types/app-env";

export default new Hono<AppEnv>().get("/", (c) => c.json({ data: { ok: true }, error: null }));
