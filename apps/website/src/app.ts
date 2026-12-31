import type { Health } from "@repo/contracts";
import { type OnDb, readHealth } from "@repo/db";

export type AppDeps = { readonly db: OnDb; readonly analyticsId?: string | undefined };

export type Bindings = {
  HYPERDRIVE: { readonly connectionString: string };
  LYNKFIRE_ANALYTICS_ID?: string;
};

export type RenderPage = (request: Request, deps: AppDeps) => Response | Promise<Response>;

const UNAVAILABLE = { code: "DATABASE_UNAVAILABLE", message: "The database cannot be read" };

async function answerHealth(db: OnDb): Promise<Response> {
  const readable = await db(readHealth).catch(() => false);
  if (!readable) return Response.json({ data: null, error: UNAVAILABLE }, { status: 503 });
  const data: Health = { database: "ok" };
  return Response.json({ data, error: null });
}

// -----
// A Username is one path segment, so the Worker's own addresses start with
// `/-/`, which no Page can take.
// -----
export const buildWorker =
  (renderPage: RenderPage, resolveDeps: (env: Bindings) => AppDeps) =>
  async (request: Request, env: Bindings): Promise<Response> => {
    if (request.method === "GET" && new URL(request.url).pathname === "/-/health") {
      return answerHealth(resolveDeps(env).db);
    }
    return renderPage(request, resolveDeps(env));
  };
