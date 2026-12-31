import { type FormEvent, useState } from "react";

import { createAccount, type SignUpResult } from "../api";

export function useSignUp() {
  const [result, setResult] = useState<SignUpResult | null>(null);
  const [isSigningUp, setSigningUp] = useState(false);

  const signUp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const text = (name: string) => String(fields.get(name));
    if (text("password") !== text("confirmPassword")) return setResult({ refusal: "Passwords don't match" });
    setSigningUp(true);
    setResult(null);
    const body = {
      inviteCode: text("inviteCode"),
      username: text("username"),
      email: text("email"),
      password: text("password"),
    };
    const answer = await createAccount(body).catch(() => ({ refusal: "Please try again." }));
    setResult(answer);
    setSigningUp(false);
  };

  return { result, isSigningUp, signUp };
}
