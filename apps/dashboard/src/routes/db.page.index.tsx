import { createFileRoute } from "@tanstack/react-router";

import { DashboardSection } from "#/modules/dashboard";

export const Route = createFileRoute("/db/page/")({
  component: () => <DashboardSection section="page" />,
});
