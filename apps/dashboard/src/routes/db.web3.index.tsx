import { createFileRoute } from "@tanstack/react-router";

import { DashboardSection } from "#/modules/dashboard";

export const Route = createFileRoute("/db/web3/")({
  component: () => <DashboardSection section="web3" />,
});
