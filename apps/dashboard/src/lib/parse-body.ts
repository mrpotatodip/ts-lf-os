import type { z } from "zod";

import { AppError } from "#/lib/errors";

export const parseBody = async <Schema extends z.ZodType>(
  request: Request,
  schema: Schema,
  message?: string,
): Promise<z.output<Schema>> => {
  const body = schema.safeParse(await request.json().catch(() => null));
  if (body.success) return body.data;
  throw new AppError(400, "VALIDATION_ERROR", message ?? body.error.issues[0]?.message ?? "Check what you entered");
};
