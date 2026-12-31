# Database

**Covers:** `packages/db` (`@repo/db`): the Drizzle schema for the platform core and every module, the migrations, the tenant transaction helper and the queries that map rows to the types of the core and the modules (ADR 0008). Tenancy rules for every table are in `docs/standards/tenancy.md`.

| # | Section |
|---|---|
| 1 | [Database: Tables and migrations](#1-database-tables-and-migrations) |
| 2 | [Database: Queries and tests](#2-database-queries-and-tests) |

---

## 1. Database: Tables and migrations

**1.1 `[House]` A table name starts with its group,** and `table-names.test.ts` fails on any other name: `tenant_`, `party_`, `platform_` or `access_` for the platform core, `pos_` for the POS, `golf_` for golf. `tenants`, `parties` and `audit_log` are roots with no prefix. A new module adds its group to that test.

**1.2 `[House]` Each group's tables are in one schema file,** such as `src/schema/pos.ts`. A module's package holds no table; `@repo/db` maps rows to the module's types.

**1.3 `[House]` A migration is generated, then completed by hand in the same file.** Run `pnpm --filter @repo/db db:generate`, then append the owner (`OWNER TO elise_owner`), grants, row-level security, policies and triggers for every table it creates (tenancy 1.3). Never edit a migration that has run on a shared database; add a new one.

**1.4 `[House]` `elise_app` never gets `delete`,** and an append-only table (price rows, bundle components, payments, allocations, and later ledgers) gets only `select` and `insert`. A record leaves use by being archived.

**1.5 `[House]` Column types follow the domain.** Money is `bigint` minor units, a business date is `date` read as a string, a moment is `timestamptz`, a minute of the day is an `integer` with a range check. A short list of kinds is a tenant table with a `key` (`pos_channels`) or a `text` column with a check, never a Postgres enum.

**1.6 `[House]` A rule the database can keep goes in the database:** a check, a unique index or a trigger, next to the table, such as one standard price list per tenant and a SKU code that never changes.

**1.7 `[House]` Apply a migration to a real database only with the owner's approval.**

---

## 2. Database: Queries and tests

**2.1 `[House]` Queries run inside `withTenant`,** and still filter by `tenant_id` (tenancy 2.1, 2.2).

**2.2 `[House]` Tests run on pglite with every migration applied,** through `openTestDb()`, and switch to `elise_app` before they read or write, so row-level security applies as it does in production.

**2.3 `[House]` A new table joins `tenant-isolation.test.ts`** by having a `tenant_id` column; the test lists every such table from the catalogue and fails until it has its policy.
