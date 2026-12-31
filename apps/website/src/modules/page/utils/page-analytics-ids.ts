import { AnalyticsIdSchema } from "@repo/contracts";

export const pageAnalyticsIds = (lynkfireId: string | undefined, ownerId: string) =>
  [lynkfireId, ownerId].flatMap((id) => {
    const parsed = AnalyticsIdSchema.safeParse(id);
    return parsed.success ? [parsed.data] : [];
  });
