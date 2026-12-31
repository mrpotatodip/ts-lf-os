import { Hono } from "hono";

import type { AppEnv } from "#/types/app-env";

import { createFirstPage } from "./api";

const firstPage = new Hono<AppEnv>();
firstPage.route("/", createFirstPage);

export default firstPage;
