# Worker frontend

Ported from ts-elise-lab (ADR 0004) and fitted to `apps/elise-os-web`.

**Covers:** the web app as a Cloudflare Worker and as an installed app: bindings, what it keeps to sign in, and the service worker.

**Doesn't cover:** the React rules for components, routes and queries (React). Those apply as well.

| # | Section |
|---|---|
| 1 | [Worker frontend: Secrets and bindings](#1-worker-frontend-secrets-and-bindings) |
| 2 | [Worker frontend: Credentials and sessions](#2-worker-frontend-credentials-and-sessions) |
| 3 | [Worker frontend: The installed app and offline](#3-worker-frontend-the-installed-app-and-offline) |

---

## 1. Worker frontend: Secrets and bindings

**1.1 `[House]` Read bindings and secrets inside the request, from `env` in `cloudflare:workers`.** Don't read them at module load: on Workers they exist only during a request.

**1.2 `[House]` The browser never calls a service that needs a secret.** The Worker calls it, and the secret stays there. The POS API is reached over the `API` service binding, not a public URL.

**1.3 `[House]` Declare every binding in `wrangler.jsonc`, then run `pnpm cf-typegen`.** The generated `worker-configuration.d.ts` is the only source of `Env`. It leaves out the Workers runtime types, which clash with the DOM's; `src/worker-env.d.ts` adds the two names the app needs. An env var also goes in the app's `.env.schema` (Env); the app has none today.

---

## 2. Worker frontend: Credentials and sessions

**2.1 `[House]` The device credential is kept in IndexedDB on the tablet** and sent only to the app's own origin. It is never in a cookie, a URL, a query key or a log.

**2.2 `[House]` A staff session token is kept in memory only.** Signing out, or closing the app, drops it (ADR 0012).

**2.3 `[House]` Take the tenant, store and staff from the credential and the session, never from input** (Tenancy). The API reads them; the web app sends nothing that names them.

**2.4 `[House]` A server function or route that touches a dashboard user's data checks the session first.** A route guard alone is not enough, because it is a public endpoint. The dashboard has no server function of its own: its calls go through `/api` with the session cookie, and the POS API checks the session on every route.

---

## 3. Worker frontend: The installed app and offline

**3.1 `[House]` The service worker caches the app's own page and built files, never an `/api/` answer** (`src/service-worker/shell-cache.ts`). A cached answer would be one terminal's state at one past moment. The dashboard is online only, so the worker leaves `/dashboard` pages to the network too.

**3.2 `[House]` The service worker is built after the app,** by `vite.service-worker.config.ts`, with the list of files that build made. A file the app needs offline goes through the build or into `public/`.

**3.3 `[House]` A new service worker takes over when the app is closed,** not while it is open, so a screen never loses its files in the middle of a sale.
