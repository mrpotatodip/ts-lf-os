import { Hono } from "hono";

import type { AppEnv } from "#/types/app-env";

import { createLink, deleteLink, listLinks, listPages, orderLinks, updateLink } from "./api";

const links = new Hono<AppEnv>();
for (const route of [listPages, listLinks, createLink, updateLink, deleteLink, orderLinks]) links.route("/", route);

export default links;
