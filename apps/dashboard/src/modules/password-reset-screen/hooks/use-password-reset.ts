import { type FormEvent, useState } from "react";

export type PasswordResetResult = { isDone: true } | { refusal: string };

export function usePasswordReset(send: (fields: FormData) => Promise<string | null>) {
  const [result, setResult] = useState<PasswordResetResult | null>(null);
  const [isSending, setSending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setSending(true);
    setResult(null);
    const refusal = await send(fields).catch(() => "Please try again.");
    setResult(refusal === null ? { isDone: true } : { refusal });
    setSending(false);
  };

  return { result, isSending, submit };
}
