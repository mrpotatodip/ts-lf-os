# Worker frontend

**Covers:** `apps/website`, `apps/dashboard` and `apps/lf-core-api` as Cloudflare Workers: the entry, bindings and environments.

**Doesn't cover:** the React rules for components and routes (React) and the dashboard's API (Hono JS). Those apply as well.

| # | Section |
|---|---|
| 1 | [Worker frontend: The entry](#1-worker-frontend-the-entry) |
| 2 | [Worker frontend: Secrets and bindings](#2-worker-frontend-secrets-and-bindings) |
| 3 | [Worker frontend: Environments](#3-worker-frontend-environments) |

---

## 1. Worker frontend: The entry

**1.1 `[House]` `src/server.ts` only wires.** It passes what the Worker is made of to `buildWorker()` in `src/app.ts`, which decides who answers: a web app passes the TanStack Start handler, and a Worker that reads data passes `depsFromEnv()`. Tests call `buildWorker()` with their own dependencies. The dashboard passes `/api` and `/api/*` to its `API` service binding unchanged.

**1.2 `[House]` The website's own addresses start with `/-/`,** so none can take a Username's address. The exception is the current app's asset addresses: `/badge/`, `/default/` and `/website/`, which moved data holds, and the files at the top of `public/`. A Page's address is one segment, so a file in a folder cannot take it. Each folder name is also reserved as a Username, and each top file has a dot, which no new Username may hold. `public-addresses.test.ts` checks both.

---

## 2. Worker frontend: Secrets and bindings

**2.1 `[House]` Read bindings and secrets inside the request.** Don't read them at module load.

**2.2 `[House]` The browser never calls a service that needs a secret.** The Worker calls it, and the secret stays there.

**2.3 `[House]` Declare every binding in `wrangler.jsonc` and in the app's `Bindings` type.** An env var also goes in the app's `.env.schema` (Env).

---

## 3. Worker frontend: Environments

**3.1 `[House]` `test` and `live` are separate,** each with its own Worker and database. Bindings are not inherited, so each environment in `wrangler.jsonc` names its own. The top level is local development.

**3.2 `[House]` A web app picks its environment at build time:** `pnpm build:test` or `pnpm build:live`. The API picks it at deploy time: `wrangler deploy --env test` or `--env live`. A deploy to either needs the owner's approval.
