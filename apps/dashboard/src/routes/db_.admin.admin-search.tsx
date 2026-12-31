import { createFileRoute, redirect } from "@tanstack/react-router";

import { AdminScreenSearch, readAdminAccess } from "#/modules/admin-screen";

export const Route = createFileRoute("/db_/admin/admin-search")({
  ssr: false,
  beforeLoad: async () => {
    if (!(await readAdminAccess())) throw redirect({ to: "/db" });
  },
  component: AdminScreenSearch,
});
