import { Hono } from "hono";

import type { AppEnv } from "#/types/app-env";

import { createAccount } from "./api";

export default new Hono<AppEnv>().route("/", createAccount);
