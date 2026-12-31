import { OkSchema, type SignUp, type SignUpBody, SignUpSchema } from "@repo/contracts";
import { z } from "zod";

import { readFailure } from "#/lib/read-failure";

const SignUpAnswerSchema = z.object({ data: SignUpSchema });
const VerifiedAnswerSchema = z.object({ data: OkSchema });

export type SignUpResult = { done: SignUp } | { refusal: string };

export async function createAccount(body: SignUpBody): Promise<SignUpResult> {
  const response = await fetch("/api/sign-up", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.ok) return { done: SignUpAnswerSchema.parse(await response.json()).data };
  return { refusal: (await readFailure(response)).message };
}

export async function createEmailVerification(token: string): Promise<boolean> {
  const response = await fetch("/api/email-verification", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ token }),
  });
  if (!response.ok) return false;
  VerifiedAnswerSchema.parse(await response.json());
  return true;
}
