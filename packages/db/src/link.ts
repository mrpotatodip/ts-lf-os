import { and, asc, eq, gt, isNull, lte, or, sql } from "drizzle-orm";

import type { Db } from "./database.ts";
import { findPageId } from "./page.ts";
import { links } from "./schema/index.ts";

// -----
// A Mallow block stays after its end time:
// its countdown then says the drop has ended.
// -----
export async function readLinks(db: Db, username: string) {
  const pageId = await findPageId(db, username);
  if (!pageId) return [];
  return db
    .select({
      id: links.id,
      size: links.size,
      type: links.type,
      label: links.label,
      description: links.description,
      image: links.image,
      images: links.images,
      url: links.url,
      labelColor: links.labelColor,
      descriptionColor: links.descriptionColor,
      animation: links.animation,
      endsAt: links.endsAt,
    })
    .from(links)
    .where(
      and(
        eq(links.pageId, pageId),
        eq(links.hidden, false),
        or(isNull(links.startsAt), lte(links.startsAt, sql`now()`)),
        or(isNull(links.endsAt), gt(links.endsAt, sql`now()`), eq(links.type, "mallow")),
      ),
    )
    .orderBy(asc(links.position));
}
