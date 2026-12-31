import { createFileRoute } from "@tanstack/react-router";

import { AdminScreenSearch } from "#/modules/admin-screen";

export const Route = createFileRoute("/db/admin/admin-search")({
  component: AdminScreenSearch,
});
