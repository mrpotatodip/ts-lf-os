import { useNavigate } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";

import { createSession } from "../api";

export function useSignIn() {
  const navigate = useNavigate();
  const [failure, setFailure] = useState<string | null>(null);
  const [isSigningIn, setSigningIn] = useState(false);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setSigningIn(true);
    setFailure(null);
    const code = await createSession({
      email: String(fields.get("email")),
      password: String(fields.get("password")),
    }).catch(() => "UNKNOWN");
    if (code === null) return navigate({ to: "/db" });
    setFailure(code);
    setSigningIn(false);
  };

  return { failure, isSigningIn, signIn };
}
