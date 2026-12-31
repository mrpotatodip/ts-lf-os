import { z } from "zod";

export const OkSchema = z.object({ ok: z.literal(true) });

export const FailureAnswerSchema = z.object({ error: z.object({ code: z.string(), message: z.string() }) });

export type Ok = z.infer<typeof OkSchema>;
export type FailureAnswer = z.infer<typeof FailureAnswerSchema>;
