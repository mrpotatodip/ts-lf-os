import { z } from "zod";

export const CreateInviteCodeBodySchema = z.object({ accountId: z.string().min(1) });

export const InviteCodeSchema = z.object({ code: z.string() });

export type CreateInviteCodeBody = z.infer<typeof CreateInviteCodeBodySchema>;

export type InviteCode = z.infer<typeof InviteCodeSchema>;
