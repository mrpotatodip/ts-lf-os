import type { OnDb } from "@repo/db";

import { buildApi } from "#/api";
import type { AuthSettings } from "#/lib/auth";
import type { EmailBinding } from "#/lib/email";

export type AppDeps = { readonly db: OnDb; readonly auth: AuthSettings; readonly websiteUrl: string };

export type Bindings = {
  HYPERDRIVE: { readonly connectionString: string };
  EMAIL: EmailBinding;
  DASHBOARD_URL: string;
  WEBSITE_URL: string;
  AUTH_SECRET: string;
  FIREBASE_SCRYPT_SIGNER_KEY: string;
  FIREBASE_SCRYPT_SALT_SEPARATOR: string;
  FIREBASE_SCRYPT_ROUNDS: string;
  FIREBASE_SCRYPT_MEM_COST: string;
};

export type RenderPage = (request: Request) => Response | Promise<Response>;

export const buildWorker = (renderPage: RenderPage, resolveDeps: (env: Bindings) => AppDeps) => {
  const api = buildApi(resolveDeps);
  return async (request: Request, env: Bindings): Promise<Response> => {
    const { pathname } = new URL(request.url);
    if (pathname === "/api" || pathname.startsWith("/api/")) return api.fetch(request, env);
    return renderPage(request);
  };
};
