import { type SignUp, type SignUpBody, SignUpSchema } from "@repo/contracts";
import { z } from "zod";

const SignUpAnswerSchema = z.object({ data: SignUpSchema });
const FailureAnswerSchema = z.object({ error: z.object({ message: z.string() }) });

export type SignUpResult = { done: SignUp } | { refusal: string };

export async function createAccount(body: SignUpBody): Promise<SignUpResult> {
  const response = await fetch("/api/sign-up", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.ok) return { done: SignUpAnswerSchema.parse(await response.json()).data };
  return { refusal: FailureAnswerSchema.parse(await response.json()).error.message };
}

export async function createEmailVerification(token: string): Promise<boolean> {
  const response = await fetch("/api/email-verification", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ token }),
  });
  return response.ok;
}
