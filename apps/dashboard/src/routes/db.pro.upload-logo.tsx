import { createFileRoute } from "@tanstack/react-router";

import { EditorDesignScreen, readDesign } from "#/modules/editor";

export const Route = createFileRoute("/db/pro/upload-logo")({
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => readDesign(deps.page),
  component: () => <EditorDesignScreen section="logo" />,
});
