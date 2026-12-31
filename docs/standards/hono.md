# Hono JS

**Covers:** the dashboard's API, served under `/api` by `apps/lf-core-api`: files under a module's `api/`, each module's `index.ts`, the middleware in `src/lib/` and `src/api.ts`, where middleware, `onError` and mounts live.

**Doesn't cover:** what services (`handlers/`) do with effects (`docs/standards/effect.md`), the queries behind them, which are in `@repo/db` (`docs/standards/database.md`), and the screens (React).

| # | Section |
|---|---|
| 1 | [Hono JS: Module layout](#1-hono-js-module-layout) |
| 2 | [Hono JS: Handlers](#2-hono-js-handlers) |
| 3 | [Hono JS: Responses and errors](#3-hono-js-responses-and-errors) |
| 4 | [Hono JS: The session](#4-hono-js-the-session) |
| 5 | [Hono JS: Routes and paths](#5-hono-js-routes-and-paths) |

---

## 1. Hono JS: Module layout

**1.1 `[House]` One feature, one module** in `src/modules/{module}/` (kebab-case), with only the folders it needs: `api/` (one route per file and an `index.ts` barrel), `handlers/` (services, never importing `hono`'s `Context`), `__tests__/`. Each of `api/` and `handlers/` has an `index.ts` barrel, and other code imports through it.

**1.2 `[House]` One route per file.** Each route file default-exports its own `new Hono<AppEnv>()`. The module's `index.ts` only mounts them at `"/"`, and `src/api.ts` mounts the module under its prefix with `api.route()`.

**1.3 `[House]` A shape that the screens also read or send lives in `@repo/contracts`** (`docs/standards/contracts.md`), never in the module.

**1.4 `[House]` Code two modules need moves to `src/lib/`.** A module never imports from another module's folders.

**1.5 `[House]` Use the `#/` alias** for imports from outside the module.

---

## 2. Hono JS: Handlers

**2.1 `[House]` Keep a handler thin and inline:** read validated input and the session from the context, call one service with `runEffect()`, return the envelope. No queries or business rules in a route file.

**2.2 `[House]` Validate every input with a schema from `@repo/contracts`** before the service sees it. A failure answers 400 `VALIDATION_ERROR` in the envelope.

**2.3 `[Lint]` No Hono RPC client** (`no-restricted-imports` on `hono/client`). The screens call the API and parse the answer with a contract.

---

## 3. Hono JS: Responses and errors

**3.1 `[House]` Every JSON response is the envelope:** `{ data, error: null }` on success, `{ data: null, error: { code, message } }` on failure. That includes sign-in and sign-out.

**3.2 `[House]` Throw `AppError` from `src/lib/errors.ts`,** or fail an effect with a shared tag (Effect 2.2). Never catch an error in a route.

**3.3 `[House]` A 5xx carries a fixed message,** never a driver message, a tag name or a stack. `api.onError` and `api.notFound` are set in `src/api.ts` only.

**3.4 `[House]` A client branches on the error code,** never on the message.

---

## 4. Hono JS: The session

**4.1 `[House]` The caller comes from the session and nowhere else.** The server decides who may change what by the Account ID of the session. Never take an Account ID or an owner from a header, query or body.

---

## 5. Hono JS: Routes and paths

**5.1 `[House]` New routes are REST-shaped:** `GET /` lists, `GET /:id` reads one, `POST /` creates with 201, `PATCH /:id` updates. Sub-resources nest under the parent. No verb paths.

**5.2 `[House]` Read bindings through `AppDeps`** (`src/lib/deps.ts`): a route or service takes what it needs from `c.get("deps")`, so a test passes its own.

**5.3 `[House]` No background work without a handle.** Work that outlives the response goes through `c.executionCtx.waitUntil()`.
