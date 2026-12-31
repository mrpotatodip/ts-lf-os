import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

import { EditorImagesScreen, readPageImages } from "#/modules/editor";
import { readSession } from "#/modules/login";

export const Route = createFileRoute("/db_/page/upload-cover-multi")({
  ssr: false,
  validateSearch: z.object({ page: z.string().optional().catch(undefined) }),
  beforeLoad: async () => {
    if (!(await readSession())) throw redirect({ to: "/login" });
  },
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => readPageImages(deps.page),
  component: () => <EditorImagesScreen slot="cover" />,
});
