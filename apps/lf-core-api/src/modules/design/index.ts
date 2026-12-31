import { Hono } from "hono";

import type { AppEnv } from "#/types/app-env";

import { readDesign, updateDesign } from "./api";

const design = new Hono<AppEnv>();
for (const route of [readDesign, updateDesign]) design.route("/", route);

export default design;
