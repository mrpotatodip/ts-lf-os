import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { PasswordResetScreenChoose } from "#/modules/password-reset-screen";

export const Route = createFileRoute("/verify-reset-password")({
  ssr: false,
  validateSearch: z.object({ token: z.string().catch("") }),
  component: PasswordResetScreenChoose,
});
