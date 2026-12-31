import { Hono } from "hono";

import { requireAdmin } from "#/lib/require-admin";
import { requireOwnOrigin } from "#/lib/require-own-origin";
import type { AppEnv } from "#/types/app-env";

import { createInviteCode, listAccounts, readAdmin, updateAccount } from "./api";

export default new Hono<AppEnv>()
  .use("*", requireOwnOrigin, requireAdmin)
  .route("/", readAdmin)
  .route("/", listAccounts)
  .route("/", updateAccount)
  .route("/", createInviteCode);
