import { createFileRoute, useLoaderData } from "@tanstack/react-router";
import { z } from "zod";

import { createEmailVerification, SignUpScreenVerification } from "#/modules/sign-up-screen";

export const Route = createFileRoute("/verify-email")({
  ssr: false,
  validateSearch: z.object({ token: z.string().catch("") }),
  loaderDeps: ({ search }) => search,
  // -----
  // A failed call shows the same error as a refused token, never success.
  // -----
  loader: async ({ deps }) => ({ isVerified: await createEmailVerification(deps.token).catch(() => false) }),
  component: VerifyEmail,
});

function VerifyEmail() {
  const { isVerified } = useLoaderData({ from: "/verify-email" });
  return <SignUpScreenVerification isVerified={isVerified} />;
}
