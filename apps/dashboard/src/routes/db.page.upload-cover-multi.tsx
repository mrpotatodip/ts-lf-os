import { createFileRoute } from "@tanstack/react-router";

import { EditorImagesScreen, readPageImages } from "#/modules/editor";

export const Route = createFileRoute("/db/page/upload-cover-multi")({
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => readPageImages(deps.page),
  component: () => <EditorImagesScreen slot="cover" />,
});
