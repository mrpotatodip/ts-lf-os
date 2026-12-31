import { z } from "zod";

import { NewPasswordSchema } from "../sign-up/index.ts";

export const CreatePasswordResetBodySchema = z.object({ email: z.email("Enter a valid email").toLowerCase() });

export const UpdatePasswordResetBodySchema = z.object({ token: z.string(), password: NewPasswordSchema });

export type CreatePasswordResetBody = z.infer<typeof CreatePasswordResetBodySchema>;

export type UpdatePasswordResetBody = z.infer<typeof UpdatePasswordResetBodySchema>;
