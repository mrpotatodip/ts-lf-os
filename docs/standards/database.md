# Database

**Covers:** `packages/db` (`@repo/db`): the Drizzle schema, the migrations, the connection helper and the queries.

| # | Section |
|---|---|
| 1 | [Database: Tables and migrations](#1-database-tables-and-migrations) |
| 2 | [Database: Queries and tests](#2-database-queries-and-tests) |

---

## 1. Database: Tables and migrations

**1.1 `[House]` Each entity's tables are in one schema file** under `src/schema/`. Columns are camelCase in TypeScript and snake_case in the database.

**1.2 `[House]` A migration is generated with `pnpm --filter @repo/db db:generate`,** and anything Drizzle cannot express, such as a seed row or a trigger, is appended to the same file. Never edit a migration that has run on a shared database; add a new one.

**1.3 `[House]` Column types follow the domain.** A moment is `timestamptz`. A short list of kinds is a `text` column with a check, never a Postgres enum.

**1.4 `[House]` A rule the database can keep goes in the database:** a check, a unique index or a trigger, next to the table, such as a Username that is unique without regard to capitals.

**1.5 `[House]` Apply a migration to a real database only with the owner's approval.**

---

## 2. Database: Queries and tests

**2.1 `[House]` Queries live in `@repo/db`** and take a `Db` as their first argument. A Worker opens one with `onConnection()`, per request, over Hyperdrive.

**2.2 `[House]` Hyperdrive query caching stays off** on every config, so a creator sees their own change at once.

**2.3 `[House]` Tests run on pglite with every migration applied.**
