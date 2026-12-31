import { eq, sql } from "drizzle-orm";

import type { Db } from "./database.ts";
import { pages } from "./schema/index.ts";

export async function readPage(db: Db, username: string) {
  const rows = await db
    .select({
      username: pages.username,
      displayName: pages.displayName,
      tag: pages.tag,
      about: pages.about,
      avatarImages: pages.avatarImages,
      coverImages: pages.coverImages,
    })
    .from(pages)
    .where(eq(sql`lower(${pages.username})`, sql`lower(${username})`))
    .limit(1);
  return rows[0];
}
