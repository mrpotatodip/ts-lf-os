import { Hono } from "hono";

import { requireOwnOrigin } from "#/lib/origin";
import { requireAccount } from "#/lib/require-account";
import type { AppEnv } from "#/types/app-env";

import { createLink, deleteLink, listLinks, listPages, orderLinks, requireOwnPage, updateLink } from "./api";

const links = new Hono<AppEnv>();
links.use("*", requireOwnOrigin, requireAccount);
links.use("/:pageId/*", requireOwnPage);
for (const route of [listPages, listLinks, createLink, updateLink, deleteLink, orderLinks]) links.route("/", route);

export default links;
