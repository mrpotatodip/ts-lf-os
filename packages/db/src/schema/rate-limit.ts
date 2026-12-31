import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const rateLimits = pgTable("rate_limits", {
  key: text().primaryKey(),
  tries: integer().notNull(),
  endsAt: timestamp({ withTimezone: true }).notNull(),
});
