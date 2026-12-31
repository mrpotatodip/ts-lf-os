import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { createEmailVerification, SignUpScreenVerifyEmail } from "#/modules/sign-up-screen";

export const Route = createFileRoute("/verify-email")({
  ssr: false,
  validateSearch: z.object({ token: z.string().catch("") }),
  loaderDeps: ({ search }) => search,
  // -----
  // A failed call shows the same error as a refused token, never success.
  // -----
  loader: async ({ deps }) => ({ isVerified: await createEmailVerification(deps.token).catch(() => false) }),
  component: SignUpScreenVerifyEmail,
});
