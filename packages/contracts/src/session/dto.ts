import { z } from "zod";

export const CreateSessionBodySchema = z.object({ email: z.string().min(1), password: z.string().min(1) });

export const SessionSchema = z.object({ email: z.string(), name: z.string() });

export type CreateSessionBody = z.infer<typeof CreateSessionBodySchema>;

export type Session = z.infer<typeof SessionSchema>;
