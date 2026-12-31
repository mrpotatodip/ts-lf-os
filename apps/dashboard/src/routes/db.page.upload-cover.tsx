import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/db/page/upload-cover")({
  beforeLoad: () => {
    throw redirect({ to: "/db/page/upload-cover-multi" });
  },
});
