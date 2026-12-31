export type ApiBinding = {
  fetch(request: Request): Promise<Response>;
};

export type Bindings = {
  API: ApiBinding;
};

export type RenderPage = (request: Request) => Response | Promise<Response>;

export const buildWorker =
  (renderPage: RenderPage) =>
  async (request: Request, env: Bindings): Promise<Response> => {
    const { pathname } = new URL(request.url);
    if (pathname === "/api" || pathname.startsWith("/api/")) return env.API.fetch(request);
    return renderPage(request);
  };
