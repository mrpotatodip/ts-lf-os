import { type CreateSessionBody, SessionSchema } from "@repo/contracts";
import { z } from "zod";

const SessionAnswerSchema = z.object({ data: SessionSchema });
const FailureAnswerSchema = z.object({ error: z.object({ code: z.string() }) });

export async function readSession() {
  const response = await fetch("/api/session");
  if (response.status === 401) return null;
  return SessionAnswerSchema.parse(await response.json()).data;
}

// -----
// Answers the error code of a refused sign-in, or null when signed in.
// -----
export async function createSession(body: CreateSessionBody): Promise<string | null> {
  const response = await fetch("/api/session", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.ok) return null;
  return FailureAnswerSchema.parse(await response.json()).error.code;
}

export async function deleteSession(): Promise<void> {
  const response = await fetch("/api/session", { method: "DELETE" });
  if (!response.ok) throw new Error(`Sign out failed with status ${response.status}`);
}
