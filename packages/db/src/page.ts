import { eq, sql } from "drizzle-orm";

import type { Db } from "./database.ts";
import { accounts, pages } from "./schema/index.ts";

export async function readPage(db: Db, username: string) {
  const rows = await db
    .select({
      username: pages.username,
      displayName: pages.displayName,
      tag: pages.tag,
      about: pages.about,
      avatarImages: pages.avatarImages,
      coverImages: pages.coverImages,
      theme: pages.theme,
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
      isPro: accounts.isPro,
      proVia: accounts.proVia,
    })
    .from(pages)
    .leftJoin(accounts, eq(pages.accountId, accounts.id))
    .where(eq(sql`lower(${pages.username})`, sql`lower(${username})`))
    .limit(1);
  return rows[0];
}
