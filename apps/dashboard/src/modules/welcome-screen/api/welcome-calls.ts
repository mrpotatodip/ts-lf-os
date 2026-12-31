import { OwnPageListItemSchema } from "@repo/contracts";
import { z } from "zod";

import { readFailure } from "#/lib/read-failure";

const AddedAnswerSchema = z.object({ data: OwnPageListItemSchema });

// -----
// Answers the message of a refusal, or null when the Page was made.
// -----
export async function createFirstPage(): Promise<string | null> {
  const response = await fetch("/api/first-page", { method: "POST", headers: { "content-type": "application/json" } });
  if (!response.ok) return (await readFailure(response)).message;
  AddedAnswerSchema.parse(await response.json());
  return null;
}
