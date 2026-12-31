import { type Health, IMAGE_PATH, ImageKeySchema } from "@repo/contracts";
import { type OnDb, readHealth } from "@repo/db";

export type StoredImage = {
  readonly body: ReadableStream;
  readonly httpEtag: string;
  readonly httpMetadata?: { readonly contentType?: string } | undefined;
};

export type ImageSource = { get(key: string): Promise<StoredImage | null> };

export type AppDeps = {
  readonly db: OnDb;
  readonly analyticsId?: string | undefined;
  readonly homeAnalyticsId?: string | undefined;
  readonly images?: ImageSource | undefined;
};

export type Bindings = {
  HYPERDRIVE: { readonly connectionString: string };
  IMAGES?: ImageSource;
  LYNKFIRE_ANALYTICS_ID?: string;
  LYNKFIRE_HOME_ANALYTICS_ID?: string;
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
// A stored file is never written again under the same key, so a browser may
// keep it for good. The policy stops a file from doing anything when opened.
// -----
async function answerImage(images: ImageSource | undefined, path: string): Promise<Response> {
  const key = ImageKeySchema.safeParse(path.slice(IMAGE_PATH.length));
  const image = key.success ? await images?.get(key.data) : null;
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(image.body, {
    headers: {
      "cache-control": "public, max-age=31536000, immutable",
      "content-security-policy": "default-src 'none'; sandbox",
      "content-type": image.httpMetadata?.contentType ?? "application/octet-stream",
      etag: image.httpEtag,
      "x-content-type-options": "nosniff",
    },
  });
}

// -----
// A Username is one path segment, so the Worker's own addresses start with
// `/-/`, which no Page can take.
// -----
export const buildWorker =
  (renderPage: RenderPage, resolveDeps: (env: Bindings) => AppDeps) =>
  async (request: Request, env: Bindings): Promise<Response> => {
    const { pathname } = new URL(request.url);
    const isRead = request.method === "GET" || request.method === "HEAD";
    if (request.method === "GET" && pathname === "/-/health") return answerHealth(resolveDeps(env).db);
    if (isRead && pathname.startsWith(IMAGE_PATH)) return answerImage(resolveDeps(env).images, pathname);
    return renderPage(request, resolveDeps(env));
  };
