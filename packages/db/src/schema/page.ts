import { sql } from "drizzle-orm";
import { pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

import { user } from "./account.ts";

export const pages = pgTable(
  "pages",
  {
    id: uuid().primaryKey().defaultRandom(),
    accountId: text()
      .notNull()
      .references(() => user.id),
    username: text().notNull(),
    displayName: text().notNull(),
    tag: text().notNull().default(""),
    about: text().notNull().default(""),
    avatarImages: text().array().notNull().default([]),
    coverImages: text().array().notNull().default([]),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("pages_username_lower_unique").on(sql`lower(${table.username})`)],
);
