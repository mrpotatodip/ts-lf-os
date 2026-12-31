import { and, asc, eq, gt, isNull, lte, or, sql } from "drizzle-orm";

import type { Db } from "./database.ts";
import { links, pages } from "./schema/index.ts";

// -----
// A Mallow block stays after its end time:
// its countdown then says the drop has ended.
// -----
export async function readLinks(db: Db, username: string) {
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
    .innerJoin(pages, eq(links.pageId, pages.id))
    .where(
      and(
        eq(sql`lower(${pages.username})`, sql`lower(${username})`),
        eq(links.hidden, false),
        or(isNull(links.startsAt), lte(links.startsAt, sql`now()`)),
        or(isNull(links.endsAt), gt(links.endsAt, sql`now()`), eq(links.type, "mallow")),
      ),
    )
    .orderBy(asc(links.position));
}
