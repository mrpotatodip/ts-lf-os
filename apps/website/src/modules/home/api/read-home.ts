import { createServerFn } from "@tanstack/react-start";

import type { AppDeps } from "#/app";

export const fetchHome = createServerFn({ method: "GET" }).handler(({ context }) => {
  if (!context) throw new Error("The request has no dependencies");
  const { homeAnalyticsId }: AppDeps = context;
  return { analyticsIds: homeAnalyticsId ? [homeAnalyticsId] : [] };
});
