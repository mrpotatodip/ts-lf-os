import { createFileRoute, redirect } from "@tanstack/react-router";

import { LoginScreen, readSession } from "#/modules/login";

export const Route = createFileRoute("/login")({
  ssr: false,
  beforeLoad: async () => {
    if (await readSession()) throw redirect({ to: "/db" });
  },
  component: LoginScreen,
});
