import { Hono } from "hono";

import type { AppEnv } from "#/types/app-env";

import { createSession, deleteSession, readSession } from "./api";

export default new Hono<AppEnv>().route("/", readSession).route("/", createSession).route("/", deleteSession);
