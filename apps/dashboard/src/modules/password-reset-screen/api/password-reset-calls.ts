import {
  type CreatePasswordResetBody,
  FailureAnswerSchema,
  OkSchema,
  type UpdatePasswordResetBody,
} from "@repo/contracts";
import { z } from "zod";

const SentAnswerSchema = z.object({ data: OkSchema });

// -----
// Each answers the message of a refusal, or null when done.
// -----
async function send(method: "POST" | "PATCH", body: CreatePasswordResetBody | UpdatePasswordResetBody) {
  const response = await fetch("/api/password-reset", {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.ok) {
    SentAnswerSchema.parse(await response.json());
    return null;
  }
  return FailureAnswerSchema.parse(await response.json()).error.message;
}

export const createPasswordReset = (body: CreatePasswordResetBody) => send("POST", body);

export const updatePasswordReset = (body: UpdatePasswordResetBody) => send("PATCH", body);
