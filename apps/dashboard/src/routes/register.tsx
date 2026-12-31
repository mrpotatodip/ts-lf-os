import { createFileRoute, redirect } from "@tanstack/react-router";

import { readSession } from "#/modules/login";
import { SignUpScreenForm } from "#/modules/sign-up-screen";

export const Route = createFileRoute("/register")({
  ssr: false,
  beforeLoad: async () => {
    if (await readSession()) throw redirect({ to: "/db" });
  },
  component: SignUpScreenForm,
});
