import { onConnection } from "@repo/db";

import type { AppDeps, Bindings } from "#/app";

export const depsFromEnv = (env: Bindings): AppDeps => ({
  db: (run) => onConnection(env.HYPERDRIVE.connectionString, run),
  analyticsId: env.LYNKFIRE_ANALYTICS_ID,
  homeAnalyticsId: env.LYNKFIRE_HOME_ANALYTICS_ID,
  images: env.IMAGES,
});
