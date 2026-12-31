import { integer, pgTable, timestamp } from "drizzle-orm/pg-core";

export const healthChecks = pgTable("health_checks", {
  id: integer().primaryKey(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
