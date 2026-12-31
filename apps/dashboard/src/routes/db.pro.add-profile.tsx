import { createFileRoute } from "@tanstack/react-router";

import { EditorAddPageScreen, readDesign } from "#/modules/editor";

export const Route = createFileRoute("/db/pro/add-profile")({
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => readDesign(deps.page),
  component: EditorAddPageScreen,
});
