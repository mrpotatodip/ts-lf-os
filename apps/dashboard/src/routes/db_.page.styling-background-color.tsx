import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

import { EditorDesignScreen, readDesign } from "#/modules/editor";
import { readSession } from "#/modules/login";

export const Route = createFileRoute("/db_/page/styling-background-color")({
  ssr: false,
  validateSearch: z.object({ page: z.string().optional().catch(undefined) }),
  beforeLoad: async () => {
    if (!(await readSession())) throw redirect({ to: "/login" });
  },
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => readDesign(deps.page),
  component: () => <EditorDesignScreen section="styling" />,
});
