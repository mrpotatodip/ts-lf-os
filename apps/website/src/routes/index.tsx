import { createFileRoute } from "@tanstack/react-router";

import { fetchHome, HOME_META, HomeScreen } from "#/modules/home";
import { analyticsScripts } from "#/modules/shared";

export const Route = createFileRoute("/")({
  loader: () => fetchHome(),
  head: ({ loaderData }) => ({ meta: HOME_META, scripts: analyticsScripts(loaderData?.analyticsIds ?? []) }),
  component: HomeScreen,
});
