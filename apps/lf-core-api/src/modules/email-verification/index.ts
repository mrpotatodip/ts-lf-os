import { Hono } from "hono";

import type { AppEnv } from "#/types/app-env";

import { createEmailVerification } from "./api";

export default new Hono<AppEnv>().route("/", createEmailVerification);
