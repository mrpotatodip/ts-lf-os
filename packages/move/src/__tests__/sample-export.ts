import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { inviteCodes, links, pages, schema, user } from "@repo/db";
import { asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import type { z } from "zod";

import { importAccounts } from "../index.ts";

const migrationsFolder = fileURLToPath(new URL("../../../db/migrations", import.meta.url));

const authUser = (id: string, username: string) => ({
  localId: `uid-${id}`,
  email: `${id}@example.com`,
  emailVerified: true,
  displayName: username,
});

export async function openMoved() {
  const client = new PGlite();
  const db = drizzle(client, { schema, casing: "snake_case" });
  await migrate(db, { migrationsFolder });
  const users = [authUser("ana", "AnaArt"), authUser("ben", "ben"), authUser("cy", "anaart")];
  await importAccounts(db, JSON.stringify({ users }));
  return {
    db,
    close: () => client.close(),
    accounts: () => db.select().from(user).orderBy(asc(user.id)),
    pages: () => db.select().from(pages).orderBy(asc(pages.username)),
    links: () => db.select().from(links).orderBy(asc(links.position)),
    codes: () => db.select().from(inviteCodes).orderBy(asc(inviteCodes.code)),
  };
}

export type Moved = Awaited<ReturnType<typeof openMoved>>;

type Documents = { [id: string]: z.core.util.JSONType };
type Collections = { Profile?: Documents; Pro?: Documents; Roles?: Documents; Codes?: Documents; Referal?: Documents };

export const exportOf = (collections: Collections) =>
  JSON.stringify({ Profile: {}, Pro: {}, Roles: {}, Codes: {}, Referal: {}, ...collections });

export const profileOf = (uid: string, linkList: z.core.util.JSONType[] = []) => ({ uid, links: linkList });
