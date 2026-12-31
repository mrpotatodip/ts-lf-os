import { useNavigate } from "@tanstack/react-router";

import { deleteSession } from "../api";

export function useSignOut() {
  const navigate = useNavigate();

  return async () => {
    await deleteSession();
    await navigate({ to: "/login" });
  };
}
