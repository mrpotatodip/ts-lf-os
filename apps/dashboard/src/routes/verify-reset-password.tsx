import { createFileRoute, useSearch } from "@tanstack/react-router";
import { z } from "zod";

import { PasswordResetScreenForm } from "#/modules/password-reset-screen";

export const Route = createFileRoute("/verify-reset-password")({
  ssr: false,
  validateSearch: z.object({ token: z.string().catch("") }),
  component: VerifyResetPassword,
});

function VerifyResetPassword() {
  const { token } = useSearch({ from: "/verify-reset-password" });
  return <PasswordResetScreenForm token={token} />;
}
