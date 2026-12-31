import { z } from "zod";

export const GivenProViaSchema = z.enum(["patreon", "sponsor", "invited"]);

export const AccountSchema = z.object({
  id: z.string(),
  isPro: z.boolean(),
  proVia: z.enum(["default", ...GivenProViaSchema.options]),
});

export const AccountListItemSchema = AccountSchema.extend({ username: z.string() });

export const AccountQuerySchema = z.object({ username: z.string().trim().min(1) });

export const UpdateAccountBodySchema = z
  .object({ isPro: z.boolean(), proVia: GivenProViaSchema })
  .partial()
  .refine((change) => change.isPro !== undefined || change.proVia !== undefined);

export type UpdateAccountBody = z.infer<typeof UpdateAccountBodySchema>;

export type GivenProVia = z.infer<typeof GivenProViaSchema>;

export type Account = z.infer<typeof AccountSchema>;

export type AccountListItem = z.infer<typeof AccountListItemSchema>;

export type AccountQuery = z.infer<typeof AccountQuerySchema>;
