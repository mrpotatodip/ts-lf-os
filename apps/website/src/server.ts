import { type Bindings, buildWorker } from "#/app";
import { depsFromEnv } from "#/lib/deps";
import { renderPage } from "#/lib/render-page";

const worker = buildWorker(renderPage, depsFromEnv);

export default {
  fetch: (request: Request, env: Bindings) => worker(request, env),
};
