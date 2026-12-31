import { eq } from "drizzle-orm";

import type { Db } from "./database.ts";
import { pages } from "./schema/index.ts";

export async function replaceBackgroundImage(db: Db, pageId: string, address: string) {
  return db.transaction(async (tx) => {
    const its = eq(pages.id, pageId);
    const [before] = await tx.select({ image: pages.backgroundImage }).from(pages).where(its).for("update");
    await tx.update(pages).set({ backgroundImage: address }).where(its);
    return before?.image ?? "";
  });
}
