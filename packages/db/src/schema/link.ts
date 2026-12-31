import { sql } from "drizzle-orm";
import { boolean, check, index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { pages } from "./page.ts";

export const links = pgTable(
  "links",
  {
    id: uuid().primaryKey().defaultRandom(),
    pageId: uuid()
      .notNull()
      .references(() => pages.id, { onDelete: "cascade" }),
    position: integer().notNull(),
    size: integer().notNull(),
    type: text().notNull().default("link"),
    label: text().notNull().default(""),
    description: text().notNull().default(""),
    image: text().notNull().default(""),
    images: text().array().notNull().default([]),
    url: text().notNull().default(""),
    labelColor: text().notNull().default(""),
    descriptionColor: text().notNull().default(""),
    animation: text().notNull().default("none"),
    startsAt: timestamp({ withTimezone: true }),
    endsAt: timestamp({ withTimezone: true }),
    hidden: boolean().notNull().default(false),
  },
  (table) => [
    index("links_page_position").on(table.pageId, table.position),
    check(
      "links_type_known",
      sql`${table.type} in ('link', 'popup', 'youtube', 'text', 'featured', 'section', 'mallow')`,
    ),
    check("links_animation_known", sql`${table.animation} in ('none', 'heartbeat', 'flash')`),
  ],
);
