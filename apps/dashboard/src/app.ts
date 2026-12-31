import type { OnDb } from "@repo/db";

import { buildApi } from "#/api";

export type AppDeps = { readonly db: OnDb };

export type Bindings = { HYPERDRIVE: { readonly connectionString: string } };

export type RenderPage = (request: Request) => Response | Promise<Response>;

export const buildWorker = (renderPage: RenderPage, resolveDeps: (env: Bindings) => AppDeps) => {
  const api = buildApi(resolveDeps);
  return async (request: Request, env: Bindings): Promise<Response> => {
    const { pathname } = new URL(request.url);
    if (pathname === "/api" || pathname.startsWith("/api/")) return api.fetch(request, env);
    return renderPage(request);
  };
};
