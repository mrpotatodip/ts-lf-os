# Contracts

**Covers:** `packages/contracts` (`@repo/contracts`), the Zod shapes of the API's routes, and how apps import them.

**Doesn't cover:** shapes one app uses alone, such as a database row or an outside service's answer. Those stay in that app.

Ported from ts-elise-lab (ADR 0004).

| # | Section |
|---|---|
| 1 | [Contracts: Role in the workspace](#1-contracts-role-in-the-workspace) |
| 2 | [Contracts: Layout](#2-contracts-layout) |
| 3 | [Contracts: Schema design](#3-contracts-schema-design) |
| 4 | [Contracts: Changing a contract](#4-contracts-changing-a-contract) |

---

## 1. Contracts: Role in the workspace

**1.1 `[House]` Every route's request and success body has its schema here,** shared by `apps/elise-pos-api` and the web app. The API validates requests with them, and the web app parses answers with them.

**1.2 `[House]` Contracts depend on `zod` and nothing else:** no database package, `hono`, `react`, module or app. The arrow only goes the other way.

**1.3 `[House]` No build step.** `exports` points at the `.ts` source, and consumers use `"workspace:*"`.

---

## 2. Contracts: Layout

**2.1 `[House]` One folder per entity,** singular and kebab-case: `src/me/`, `src/store/`, each with `dto.ts` (schemas and types) and an `index.ts` barrel. `src/index.ts` re-exports each barrel with `export *`.

**2.2 `[Lint]` Import from `@repo/contracts` only,** never a file inside it (core-and-modules 2.2).

---

## 3. Contracts: Schema design

**3.1 `[House]` Every export is a schema and its inferred type:** `XSchema` and `type X = z.infer<typeof XSchema>`. Schemas go at the top of the file and types at the bottom.

**3.2 `[House]` Names:** an entity as the API returns it is `{Entity}Schema`, one row of a list `{Entity}ListItemSchema`, a request body `{Verb}{Entity}BodySchema`, route params `{Entity}ParamSchema`, query params `{Entity}QuerySchema`.

**3.3 `[House]` Put in the contract the validation both sides need** (`z.uuid()`, `.trim().min(1)`). No `z.any()`.

**3.4 `[House]` Contracts describe the wire, not the database.** An amount is an integer in minor units. A moment travels as an ISO string, and a schema never uses `z.date()`.

**3.5 `[House]` Apps import contract schemas; they don't retype them.** Build on one with `.extend()`, `.pick()` or `.array()`.

---

## 4. Contracts: Changing a contract

**4.1 `[House]` A contract change is a change to every consumer.** Typecheck every workspace.

**4.2 `[House]` Ship in an order that never breaks the live pair.** A new response field is optional until the API that sends it is deployed. A removed one stops being read first. A new enum value reaches the web app before the API sends it. A tighter request rule reaches the web app's form first.
