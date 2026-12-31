import { eq, sql } from "drizzle-orm";

import type { Db } from "./database.ts";
import { pages, user } from "./schema/index.ts";

// -----
// An exact spelling opens its own Page. Another spelling opens a Page only
// when a single one matches it.
// -----
export async function findPageId(db: Db, username: string): Promise<string | undefined> {
  const matches = await db
    .select({ id: pages.id, username: pages.username })
    .from(pages)
    .where(eq(sql`lower(${pages.username})`, sql`lower(${username})`));
  const exact = matches.find((match) => match.username === username);
  return (exact ?? (matches.length === 1 ? matches[0] : undefined))?.id;
}

export async function readPage(db: Db, username: string) {
  const pageId = await findPageId(db, username);
  if (!pageId) return undefined;
  const rows = await db
    .select({
      username: pages.username,
      displayName: pages.displayName,
      tag: pages.tag,
      about: pages.about,
      avatarImages: pages.avatarImages,
      coverImages: pages.coverImages,
      theme: pages.theme,
      screen: pages.screen,
      backgroundColor: pages.backgroundColor,
      backgroundImage: pages.backgroundImage,
      fonts: pages.fonts,
      logoImage: pages.logoImage,
      faviconImage: pages.faviconImage,
      metaTitle: pages.metaTitle,
      metaDescription: pages.metaDescription,
      googleAnalyticsId: pages.googleAnalyticsId,
      mallowWallet: pages.mallowWallet,
      mallowUsername: pages.mallowUsername,
      dripWallet: pages.dripWallet,
      dripUsername: pages.dripUsername,
      isPro: user.isPro,
      proVia: user.proVia,
    })
    .from(pages)
    .leftJoin(user, eq(pages.accountId, user.id))
    .where(eq(pages.id, pageId));
  return rows[0];
}
