import { createFileRoute } from "@tanstack/react-router";

import { EditorScreen, readEditor } from "#/modules/editor";

export const Route = createFileRoute("/db/content/")({
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => readEditor(deps.page),
  component: EditorScreen,
});
