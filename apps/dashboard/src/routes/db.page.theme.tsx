import { createFileRoute } from "@tanstack/react-router";

import { EditorDesignScreen, readDesign } from "#/modules/editor";

export const Route = createFileRoute("/db/page/theme")({
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => readDesign(deps.page),
  component: () => <EditorDesignScreen section="theme" />,
});
