# Hono JS

**Covers:** route code in `apps/elise-pos-api`: files under a module's `api/`, each module's `index.ts`, the middleware in `src/lib/` and `app.ts`, where middleware, `onError` and mounts live.

**Doesn't cover:** what services (`handlers/`) do with effects (`docs/standards/effect.md`) and the queries behind them, which are in `@repo/db` (`docs/standards/database.md`).

Ported from ts-elise-lab (ADR 0004).

| # | Section |
|---|---|
| 1 | [Hono JS: Module layout](#1-hono-js-module-layout) |
| 2 | [Hono JS: Handlers](#2-hono-js-handlers) |
| 3 | [Hono JS: Responses and errors](#3-hono-js-responses-and-errors) |
| 4 | [Hono JS: The session and the tenant](#4-hono-js-the-session-and-the-tenant) |
| 5 | [Hono JS: Routes and paths](#5-hono-js-routes-and-paths) |

---

## 1. Hono JS: Module layout

**1.1 `[House]` One feature, one module** in `src/modules/{module}/` (kebab-case), with only the folders it needs: `api/` (one route per file and an `index.ts` barrel), `handlers/` (services, never importing `hono`'s `Context`), `__tests__/`. Each of `api/` and `handlers/` has an `index.ts` barrel, and other code imports through it.

**1.2 `[House]` One route per file.** Each route file default-exports its own `new Hono<AppEnv>()`. The module's `index.ts` only mounts them at `"/"`, and `app.ts` mounts the module under its prefix with `app.route()`.

**1.3 `[House]` A shape that the web app also reads or sends lives in `@repo/contracts`** (`docs/standards/contracts.md`), never in the module.

**1.4 `[House]` Code two modules need moves to `src/lib/`.** A module never imports from another module's folders.

**1.5 `[House]` Imports use the `#/` alias.** The exception is `src/cli/`, which `node` runs without the alias.

---

## 2. Hono JS: Handlers

**2.1 `[House]` Keep a handler thin and inline:** read validated input, read the session, staff and `tx` from the context, call one service with `runEffect()`, return the envelope. No queries or business rules in a route file.

**2.2 `[House]` Validate every input with `zValidator()` from `src/lib/zod-validator.ts`,** built on `hono-openapi`'s validator, with a schema from `@repo/contracts`. A failure answers 400 `VALIDATION_ERROR` in the envelope. Don't read `c.req.json()` or `c.req.query()` in a route.

**2.3 `[House]` No Hono RPC client (`hc`).** The web app calls the API and parses the answer with a contract.

---

## 3. Hono JS: Responses and errors

**3.1 `[House]` Every JSON response is the envelope:** `{ data, error: null }` on success, `{ data: null, error: { code, message } }` on failure. That includes sign-in and sign-out, which forward to better-auth and put its answer in the envelope.

**3.2 `[House]` Throw `AppError` subclasses from `src/lib/errors.ts`,** or fail an effect with a shared tag (Effect 3.1). Never catch an error in a route.

**3.3 `[House]` A 5xx carries a fixed message,** never a driver message, a tag name or a stack. `app.onError` and `app.notFound` are on the top-level app only.

**3.4 `[House]` A client branches on the error code,** never on the message.

---

## 4. Hono JS: The session and the tenant

**4.1 `[House]` The caller comes from the session and nowhere else.** `requireSession` reads the login and the tenant it picked. Never take a login, staff, tenant or store scope from a header, query or body. The one route that takes a tenant ID is `PUT /me/tenant`, which accepts it only if the login is active staff there (tenancy 2.3). The one route that takes a staff member and a time is `POST /terminal/sync` (`docs/adr/0019-sync-up.md`): each queued command's body names `staffId`, who signed it, and `at`, when. The paired device is trusted for both; the tenant, store and terminal still come from its credential. `at` is capped at the server's time, and the signer is checked against the terminal's store and the role's end at that time.

**4.2 `[House]` A tenant route runs behind `requireSession` then `tenantSession`,** set on its prefix in `app.ts`. Everything after `tenantSession` runs in one tenant transaction, and the handler reaches the database only through `c.get("tx")`. A request that fails rolls back.

**4.3 `[House]` A module's route also takes `requireModule()`** after `tenantSession`, on the module's prefix, so a tenant with the module off is refused before the handler runs.

**4.4 `[House]` A new route that serves a tenant ships with its cross-tenant case** (tenancy 3.2): another tenant's ID answers `NOT_FOUND`.

**4.5 `[House]` A route a terminal calls is under `/terminal`,** behind `terminalDevice` (ADR 0012), which `app.ts` sets on that prefix: the tenant and store come from the device credential's terminal row, and the handler reaches the database only through `c.get("tx")`. A route that needs a signed-in staff member also takes `terminalStaff`.

---

## 5. Hono JS: Routes and paths

**5.1 `[House]` New routes are REST-shaped:** `GET /` lists, `GET /:id` reads one, `POST /` creates with 201, `PATCH /:id` updates. Sub-resources nest under the parent. No verb paths. Sign-in and sign-out keep better-auth's paths.

**5.2 `[House]` Read bindings from `c.env` through `AppDeps`** (`src/lib/app-deps.ts`): a route or service takes what it needs from `c.get("deps")`, so a test passes its own.

**5.3 `[House]` No background work without a handle.** Work that outlives the response goes through `c.executionCtx.waitUntil()`.
