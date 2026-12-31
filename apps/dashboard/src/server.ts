import handler from "@tanstack/react-start/server-entry";

import { type Bindings, buildWorker } from "#/app";

const worker = buildWorker((request) => handler.fetch(request));

export default {
  fetch: (request: Request, env: Bindings) => worker(request, env),
};
