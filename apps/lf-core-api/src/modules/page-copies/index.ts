import { Hono } from "hono";

import type { AppEnv } from "#/types/app-env";

import { copyPage } from "./api";

const pageCopies = new Hono<AppEnv>();
pageCopies.route("/", copyPage);

export default pageCopies;
