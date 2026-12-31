import { Hono } from "hono";

import type { AppDeps, Bindings } from "#/app";
import { AppError } from "#/lib/errors";
import { requireOwnOrigin } from "#/lib/origin";
import { requireAccount } from "#/lib/require-account";
import { requireOwnPage } from "#/lib/require-own-page";
import admin from "#/modules/admin";
import design from "#/modules/design";
import emailVerification from "#/modules/email-verification";
import firstPage from "#/modules/first-page";
import health from "#/modules/health";
import images from "#/modules/images";
import links from "#/modules/links";
import pageCopies from "#/modules/page-copies";
import passwordReset from "#/modules/password-reset";
import session from "#/modules/session";
import signUp from "#/modules/sign-up";
import type { AppEnv } from "#/types/app-env";

// -----
// Every JSON response is the envelope: `{ data, error: null }` on success and
// `{ data: null, error: { code, message } }` on failure. An error that is not
// an AppError answers 500 without its message, which may hold internals.
// -----
export const buildApi = (resolveDeps: (env: Bindings) => AppDeps) => {
  const api = new Hono<AppEnv>().basePath("/api");

  api.use("*", async (c, next) => {
    c.set("deps", resolveDeps(c.env));
    await next();
  });

  api.route("/admin", admin);
  api.route("/email-verification", emailVerification);
  api.route("/health", health);
  api.use("/first-page", requireOwnOrigin, requireAccount);
  api.route("/first-page", firstPage);
  api.use("/pages/*", requireOwnOrigin, requireAccount);
  api.use("/pages/:pageId/*", requireOwnPage);
  api.route("/pages", design);
  api.route("/pages", images);
  api.route("/pages", links);
  api.route("/pages", pageCopies);
  api.route("/password-reset", passwordReset);
  api.route("/session", session);
  api.route("/sign-up", signUp);

  api.notFound((c) => c.json({ data: null, error: { code: "NOT_FOUND", message: "Not found" } }, 404));

  api.onError((err, c) => {
    if (err instanceof AppError) {
      return c.json({ data: null, error: { code: err.code, message: err.message } }, err.status);
    }
    return c.json({ data: null, error: { code: "INTERNAL_ERROR", message: "Something went wrong" } }, 500);
  });

  return api;
};
