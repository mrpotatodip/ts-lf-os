import { countTry, type Db } from "@repo/db";
import { createMiddleware } from "hono/factory";

import { AppError } from "#/lib/errors";
import type { AppEnv } from "#/types/app-env";

const LIMITS = {
  "sign-in": { tries: 20, seconds: 15 * 60 },
  "sign-up": { tries: 20, seconds: 60 * 60 },
  "reset-request": { tries: 10, seconds: 60 * 60 },
  "reset-attempt": { tries: 10, seconds: 15 * 60 },
  "reset-email": { tries: 3, seconds: 60 * 60 },
  "verification-email": { tries: 3, seconds: 60 * 60 },
} as const;

export type Limit = keyof typeof LIMITS;

export const TOO_MANY_TRIES = {
  status: 429,
  code: "TOO_MANY_TRIES",
  message: "Too many tries. Try again later.",
} as const;

export async function isWithinLimit(db: Db, limit: Limit, who: string): Promise<boolean> {
  const { tries, seconds } = LIMITS[limit];
  return (await countTry(db, `${limit}:${who}`, seconds)) <= tries;
}

// -----
// Cloudflare sets the header on every request it passes to a Worker, so only
// local development and tests come without it.
// -----
export const limitByIp = (limit: Limit) =>
  createMiddleware<AppEnv>(async (c, next) => {
    const ip = c.req.header("cf-connecting-ip");
    if (ip && !(await c.get("deps").db((on) => isWithinLimit(on, limit, ip)))) {
      throw new AppError(TOO_MANY_TRIES.status, TOO_MANY_TRIES.code, TOO_MANY_TRIES.message);
    }
    await next();
  });
