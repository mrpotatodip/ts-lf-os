import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

import { EditorActionScreen, isLinkAction, readEditor } from "#/modules/editor";

export const Route = createFileRoute("/db/content/$action/$linkId")({
  validateSearch: z.object({ index: z.number().int().min(0).optional().catch(undefined) }),
  beforeLoad: ({ params }) => {
    if (!isLinkAction(params.action)) throw redirect({ to: "/db/content" });
  },
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => readEditor(deps.page),
  component: EditorActionScreen,
});
