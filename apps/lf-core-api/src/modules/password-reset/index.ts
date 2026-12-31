import { Hono } from "hono";

import type { AppEnv } from "#/types/app-env";

import { createPasswordReset, updatePasswordReset } from "./api";

export default new Hono<AppEnv>().route("/", createPasswordReset).route("/", updatePasswordReset);
