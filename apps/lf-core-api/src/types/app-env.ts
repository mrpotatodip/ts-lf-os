import type { AppDeps, Bindings } from "#/app";

export type AppEnv = {
  Bindings: Bindings;
  Variables: { deps: AppDeps; accountId: string };
};
