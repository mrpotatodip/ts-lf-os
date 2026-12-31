import { eq } from "drizzle-orm";

import type { Db } from "./database.ts";
import { pages, user } from "./schema/index.ts";

export async function readPageDesign(db: Db, pageId: string) {
  const [design] = await db
    .select({
      displayName: pages.displayName,
      about: pages.about,
      tags: pages.tags,
      theme: pages.theme,
      screen: pages.screen,
      backgroundColor: pages.backgroundColor,
      backgroundImage: pages.backgroundImage,
      mallowUsername: pages.mallowUsername,
      mallowWallet: pages.mallowWallet,
      dripUsername: pages.dripUsername,
      dripWallet: pages.dripWallet,
      isPro: user.isPro,
    })
    .from(pages)
    .innerJoin(user, eq(pages.accountId, user.id))
    .where(eq(pages.id, pageId));
  return design;
}

export type DesignChange = Partial<typeof pages.$inferInsert>;

export async function updatePageDesign(db: Db, pageId: string, change: DesignChange) {
  await db.update(pages).set(change).where(eq(pages.id, pageId));
}
