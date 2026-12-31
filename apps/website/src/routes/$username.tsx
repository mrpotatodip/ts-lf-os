import { createFileRoute } from "@tanstack/react-router";

import { fetchPage, pageHead, PageProfile } from "#/modules/page";

export const Route = createFileRoute("/$username")({
  loader: ({ params }) => fetchPage({ data: params.username }),
  head: ({ loaderData, match }) => (loaderData ? pageHead(loaderData, "preview" in match.search) : {}),
  component: PageProfile,
});
