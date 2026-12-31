import { createFileRoute, redirect } from "@tanstack/react-router";

import { readSession } from "#/modules/login";
import { PasswordResetScreenRequest } from "#/modules/password-reset-screen";

export const Route = createFileRoute("/forgot-password")({
  ssr: false,
  beforeLoad: async () => {
    if (await readSession()) throw redirect({ to: "/db" });
  },
  component: PasswordResetScreenRequest,
});
