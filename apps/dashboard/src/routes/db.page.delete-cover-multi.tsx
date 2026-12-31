import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/db/page/delete-cover-multi")({
  beforeLoad: () => {
    throw redirect({ to: "/db/page/upload-cover-multi" });
  },
});
