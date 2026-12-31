import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

import { accountActionTarget } from "#/modules/shared";

export const Route = createFileRoute("/verify-account-action-page")({
  ssr: false,
  validateSearch: z.object({ mode: z.string().catch("") }),
  beforeLoad: ({ search }) => {
    throw redirect({ to: accountActionTarget(search.mode) });
  },
});
