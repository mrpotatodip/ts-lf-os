import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/db/page/delete-avatar-multi")({
  beforeLoad: () => {
    throw redirect({ to: "/db/page/upload-avatar-multi" });
  },
});
