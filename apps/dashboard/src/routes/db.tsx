import { createFileRoute, redirect } from "@tanstack/react-router";

import { LoginHome, readSession } from "#/modules/login";

export const Route = createFileRoute("/db")({
  ssr: false,
  beforeLoad: async () => {
    if (!(await readSession())) throw redirect({ to: "/login" });
  },
  component: LoginHome,
});
