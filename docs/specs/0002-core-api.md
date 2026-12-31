# Spec: move the dashboard API to `apps/lf-core-api`

Status: ready for agent. Decision: `docs/adr/0002-core-api-worker.md`.

## Problem

The API and the dashboard screens share one Worker, unlike elise-os, where the API is its own app.

## Solution

`apps/lf-core-api` holds everything under `/api`. `apps/dashboard` keeps the screens and forwards `/api/*` to it. Users see no change: same URLs, cookies, answers and errors.

This is a pure move. Hono routes, Effect services, Zod contracts and queries stay as they are.

## What moves

From `apps/dashboard/src` to `apps/lf-core-api/src`:

- `api.ts` and `types/app-env.ts`.
- In each API module (`admin`, `design`, `email-verification`, `first-page`, `health`, `images`, `links`, `page-copies`, `password-reset`, `session`, `sign-up`): `api/`, `handlers/`, `index.ts` and any tests.
- The files in `lib/` that the API uses. Move a file only if no screen imports it. If both sides need it, decide by its kind: a shape goes to `@repo/contracts`, other code to a package.
- The tests that call `buildWorker`, with `firebase-sample.ts` and `no-images.ts`. `screen-addresses.test.ts` stays.

Use `git mv`, so history follows the files.

Screen modules, including their `api/` call files, stay in the dashboard.

## The two Workers

**`lf-core-api`** (Worker name `ts-lf-os-core-api`)

- `workers_dev: false` and `preview_urls: false`: no public URL.
- Bindings: `HYPERDRIVE`, `IMAGES`, `EMAIL`, with the same values per environment as the dashboard has now.
- Vars: `DASHBOARD_URL`, `WEBSITE_URL`.
- Secrets: `AUTH_SECRET` and the four `FIREBASE_SCRYPT_*`, described in its own `.env.schema`.
- `compatibility_flags: ["nodejs_compat"]` and observability on.

**`dashboard`**

- A service binding `API` to `ts-lf-os-core-api`, named in each environment, since bindings are not inherited.
- `server.ts` passes `/api` and `/api/*` to `env.API.fetch(request)`, with the request unchanged. Everything else renders as now.
- It drops the bindings, vars, secrets and dependencies that nothing in it uses any more.

`auth.url` stays the dashboard's origin, so the `Origin` check and the session cookie work as now.

## Also in the same PR

- Local development: `pnpm dev` runs both Workers, with the API as an auxiliary Worker of the dashboard's Vite config. The R2 state stays shared with the website under `.wrangler/state`.
- `scripts/setup-local.mjs` writes `apps/lf-core-api/.dev.vars`.
- Paths that name `apps/dashboard` for API code: `oxlint.config.ts`, `docs/standards/` (`hono.md`, `effect.md`, `env.md`, `worker-frontend.md`), `README.md`.
- `docs/plan.md`, "Shape": three Workers.

## Tests

- The moved API tests pass with only their imports and setup changed. Any change to an expected answer means the move changed behaviour.
- One new dashboard test: `/api/*` reaches the `API` binding with method, headers and body intact, and other paths render.
- `pnpm check` passes.
- Local run: sign in, edit a Link, upload an image and see it in the preview, sign out.

## Deploy

No workflow in this repo deploys the apps, so this is by hand, per environment:

1. Set the secrets on `ts-lf-os-core-api`.
2. Deploy `lf-core-api`. It must exist before the dashboard can bind to it.
3. Deploy the dashboard.
4. On `test`, check that a sign-in works and that the rate limit still sees the visitor's address (`cf-connecting-ip`) through the service binding.
5. Remove the unused secrets from the dashboard Worker.

## Out of scope

- The website's database reads (`read-home`, `read-page`).
- Changes to the Effect layer, the contracts or any endpoint.
- A public API for outside clients.
