import { createFileRoute, redirect } from "@tanstack/react-router";

import { readAdminAccess } from "#/modules/admin-screen";

export const Route = createFileRoute("/db/admin")({
  beforeLoad: async () => {
    if (!(await readAdminAccess())) throw redirect({ to: "/db" });
  },
});
