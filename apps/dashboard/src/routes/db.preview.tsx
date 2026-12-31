import { createFileRoute } from "@tanstack/react-router";

import { DashboardPreviewScreen } from "#/modules/dashboard";

export const Route = createFileRoute("/db/preview")({
  component: DashboardPreviewScreen,
});
