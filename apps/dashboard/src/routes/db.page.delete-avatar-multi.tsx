import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { EditorImageRemovalScreen, readPageImages } from "#/modules/editor";

export const Route = createFileRoute("/db/page/delete-avatar-multi")({
  validateSearch: z.object({ index: z.number().int().min(0).optional().catch(undefined) }),
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => readPageImages(deps.page),
  component: () => <EditorImageRemovalScreen slot="avatar" />,
});
