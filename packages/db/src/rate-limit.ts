import { lte, sql } from "drizzle-orm";

import type { Db } from "./database.ts";
import { rateLimits } from "./schema/index.ts";

// -----
// One statement counts and reads, so two requests at once can't both take the
// last try. A window that has ended starts again at one.
// -----
export async function countTry(db: Db, key: string, windowSeconds: number): Promise<number> {
  const now = new Date();
  const endsAt = new Date(now.getTime() + windowSeconds * 1000);
  const hasEnded = sql`${rateLimits.endsAt} <= ${now.toISOString()}`;
  const [row] = await db
    .insert(rateLimits)
    .values({ key, tries: 1, endsAt })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        tries: sql`case when ${hasEnded} then 1 else ${rateLimits.tries} + 1 end`,
        endsAt: sql`case when ${hasEnded} then ${endsAt.toISOString()}::timestamptz else ${rateLimits.endsAt} end`,
      },
    })
    .returning({ tries: rateLimits.tries });
  if (!row) throw new Error("The try was not counted");
  if (row.tries === 1) await db.delete(rateLimits).where(lte(rateLimits.endsAt, now));
  return row.tries;
}
