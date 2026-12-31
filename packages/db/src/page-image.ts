import { eq } from "drizzle-orm";

import type { Db } from "./database.ts";
import { pages } from "./schema/index.ts";

export type SinglePageImage = "backgroundImage" | "logoImage" | "faviconImage";

export async function replacePageImage(db: Db, pageId: string, column: SinglePageImage, address: string) {
  return db.transaction(async (tx) => {
    const its = eq(pages.id, pageId);
    const [before] = await tx.select({ image: pages[column] }).from(pages).where(its).for("update");
    await tx
      .update(pages)
      .set({ [column]: address })
      .where(its);
    return before?.image ?? "";
  });
}
