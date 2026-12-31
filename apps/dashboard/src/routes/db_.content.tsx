import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

import { EditorScreen, readEditor } from "#/modules/editor";
import { readSession } from "#/modules/login";

export const Route = createFileRoute("/db_/content")({
  ssr: false,
  validateSearch: z.object({ page: z.string().optional().catch(undefined) }),
  beforeLoad: async () => {
    if (!(await readSession())) throw redirect({ to: "/login" });
  },
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => readEditor(deps.page),
  component: EditorScreen,
});
