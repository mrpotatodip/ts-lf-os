import { eq } from "drizzle-orm";

import type { Db } from "./database.ts";
import { links, pages } from "./schema/index.ts";

export type PageCopyOutcome = { readonly id: string } | "username-taken";

// -----
// Everything the source shows is copied, images by address: the two Pages then
// share the stored files. Only the names come from the new Username.
// -----
export async function copyPage(db: Db, sourcePageId: string, username: string): Promise<PageCopyOutcome> {
  return db.transaction(async (tx) => {
    const [source] = await tx.select().from(pages).where(eq(pages.id, sourcePageId));
    if (!source) throw new Error("The source Page is gone");
    const { id: _id, createdAt: _createdAt, ...design } = source;
    const [added] = await tx
      .insert(pages)
      .values({ ...design, username, displayName: username, tag: `@${username}`, isPrimary: false, capitalTwin: false })
      .onConflictDoNothing()
      .returning({ id: pages.id });
    if (!added) return "username-taken";
    await copyLinks(tx, sourcePageId, added.id);
    return added;
  });
}

async function copyLinks(db: Db, sourcePageId: string, pageId: string): Promise<void> {
  const rows = await db.select().from(links).where(eq(links.pageId, sourcePageId));
  if (rows.length === 0) return;
  await db.insert(links).values(rows.map(({ id: _id, ...link }) => ({ ...link, pageId })));
}
