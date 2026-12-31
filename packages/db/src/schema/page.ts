import { sql } from "drizzle-orm";
import { boolean, check, index, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

type StoredFont = { family?: string; weight?: string; style?: string };

type StoredFonts = { name?: StoredFont; about?: StoredFont; link?: StoredFont };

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
    tags: text().notNull().default(""),
    avatarImages: text().array().notNull().default([]),
    coverImages: text().array().notNull().default([]),
    theme: text().notNull().default("light"),
    screen: text().notNull().default("live"),
    backgroundColor: text().notNull().default(""),
    backgroundImage: text().notNull().default(""),
    fonts: jsonb().$type<StoredFonts>().notNull().default({}),
    logoImage: text().notNull().default(""),
    faviconImage: text().notNull().default(""),
    metaTitle: text().notNull().default(""),
    metaDescription: text().notNull().default(""),
    googleAnalyticsId: text().notNull().default(""),
    mallowWallet: text().notNull().default(""),
    mallowUsername: text().notNull().default(""),
    dripWallet: text().notNull().default(""),
    dripUsername: text().notNull().default(""),
    isPrimary: boolean().notNull().default(false),
    // -----
    // Set only by the move, on a Username that an older one differs from by capitals.
    // -----
    capitalTwin: boolean().notNull().default(false),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("pages_username_unique").on(table.username),
    uniqueIndex("pages_username_lower_unique")
      .on(sql`lower(${table.username})`)
      .where(sql`not ${table.capitalTwin}`),
    index("pages_username_lower_index").on(sql`lower(${table.username})`),
    uniqueIndex("pages_one_primary_each_account")
      .on(table.accountId)
      .where(sql`${table.isPrimary}`),
    check("pages_theme_known", sql`${table.theme} in ('light', 'dark')`),
    check("pages_screen_known", sql`${table.screen} in ('live', 'preview')`),
  ],
);
