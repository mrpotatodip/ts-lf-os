import { z } from "zod";

export const VerifyEmailBodySchema = z.object({ token: z.string().min(1) });

export type VerifyEmailBody = z.infer<typeof VerifyEmailBodySchema>;
