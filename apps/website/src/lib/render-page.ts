import handler from "@tanstack/react-start/server-entry";

import type { AppDeps, RenderPage } from "#/app";

declare module "@tanstack/react-router" {
  interface Register {
    server: { requestContext: AppDeps };
  }
}

export const renderPage: RenderPage = (request, deps) => handler.fetch(request, { context: deps });
