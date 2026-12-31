import { createFileRoute } from "@tanstack/react-router";

import { HOME_META, HomeScreen } from "#/modules/home";

export const Route = createFileRoute("/")({
  head: () => ({ meta: HOME_META }),
  component: HomeScreen,
});
