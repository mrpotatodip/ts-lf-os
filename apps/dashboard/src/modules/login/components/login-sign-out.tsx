import { useNavigate } from "@tanstack/react-router";

import { deleteSession } from "../api";

export function LoginSignOut() {
  const navigate = useNavigate();
  const signOut = async () => {
    await deleteSession();
    await navigate({ to: "/login" });
  };
  return (
    <button type="button" onClick={signOut}>
      Sign Out
    </button>
  );
}
