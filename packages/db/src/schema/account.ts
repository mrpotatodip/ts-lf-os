import { sql } from "drizzle-orm";
import { boolean, check, pgTable, text } from "drizzle-orm/pg-core";

export const accounts = pgTable(
  "accounts",
  {
    id: text().primaryKey(),
    isPro: boolean().notNull().default(false),
    proVia: text().notNull().default("default"),
  },
  (table) => [check("accounts_pro_via_known", sql`${table.proVia} in ('default', 'patreon', 'sponsor', 'invited')`)],
);
