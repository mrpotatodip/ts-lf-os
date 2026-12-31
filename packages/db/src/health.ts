import type { Db } from "./database.ts";
import { healthChecks } from "./schema/index.ts";

export async function readHealth(db: Db): Promise<boolean> {
  const rows = await db.select({ id: healthChecks.id }).from(healthChecks).limit(1);
  return rows.length === 1;
}
