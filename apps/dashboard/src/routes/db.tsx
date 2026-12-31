import { createFileRoute, redirect, retainSearchParams } from "@tanstack/react-router";
import { z } from "zod";

import { DashboardShell } from "#/modules/dashboard";
import { readPageImages } from "#/modules/editor";
import { readSession } from "#/modules/login";

export const Route = createFileRoute("/db")({
  ssr: false,
  validateSearch: z.object({ page: z.string().optional().catch(undefined) }),
  search: { middlewares: [retainSearchParams(["page"])] },
  beforeLoad: async () => {
    const session = await readSession();
    if (!session) throw redirect({ to: "/login" });
    return { session };
  },
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => readPageImages(deps.page),
  component: DashboardShell,
});
