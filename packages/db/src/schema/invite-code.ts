import { sql } from "drizzle-orm";
import { check, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { user } from "./account.ts";

const moment = () => timestamp({ withTimezone: true });

export const inviteCodes = pgTable(
  "invite_codes",
  {
    code: text().primaryKey(),
    hostAccountId: text()
      .notNull()
      .references(() => user.id),
    createdAt: moment().notNull().defaultNow(),
    spentAt: moment(),
    spentByAccountId: text().references(() => user.id),
  },
  (table) => [check("invite_codes_spent_whole", sql`(${table.spentAt} is null) = (${table.spentByAccountId} is null)`)],
);
