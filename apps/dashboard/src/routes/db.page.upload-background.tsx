import { createFileRoute } from "@tanstack/react-router";

import { EditorDesignScreen, readDesign } from "#/modules/editor";

export const Route = createFileRoute("/db/page/upload-background")({
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => readDesign(deps.page),
  component: () => <EditorDesignScreen section="background" />,
});
