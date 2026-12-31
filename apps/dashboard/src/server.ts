import handler from "@tanstack/react-start/server-entry";
import type { ExecutionContext } from "hono";

import { type Bindings, buildWorker } from "#/app";
import { depsFromEnv } from "#/lib/deps";

const worker = buildWorker((request) => handler.fetch(request), depsFromEnv);

export default {
  fetch: (request: Request, env: Bindings, context: ExecutionContext) => worker(request, env, context),
};
