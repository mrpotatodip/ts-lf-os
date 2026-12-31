import { createFileRoute } from "@tanstack/react-router";

import { fetchPage, PageProfile } from "#/modules/page";

export const Route = createFileRoute("/$username")({
  loader: ({ params }) => fetchPage({ data: params.username }),
  component: PageProfile,
});
