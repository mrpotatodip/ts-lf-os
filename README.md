# ts-lf-os

A rebuild of Lynkfire, a link-in-bio product, on Cloudflare Workers and Neon. The plan is in [docs/plan.md](docs/plan.md).

## Run it locally

Needs Node 24 and pnpm 10. No Cloudflare, Neon or Firebase account is needed: the database is PGlite, images go to a simulated bucket under `.wrangler/`, and no email is sent.

Once, from a clean checkout:

```bash
pnpm install
pnpm local:setup
```

`pnpm local:setup` writes `apps/lf-core-api/.dev.vars` with made-up values and leaves an existing file as it is.

Then, in two terminals:

```bash
pnpm --filter @repo/db dev    # terminal 1: the database, with every migration applied
pnpm dev                      # terminal 2: the website, the dashboard and its API
```

The API is its own Worker, `apps/lf-core-api`. The dashboard forwards `/api/*` to it over a service binding, and its dev server runs both.

With both running, create the test Account in a third terminal:

```bash
pnpm --filter @repo/db db:seed
```

| What | Where |
|---|---|
| Website | <http://localhost:3100> |
| The test Account's Page | <http://localhost:3100/localadmin> |
| Dashboard | <http://localhost:3101> |
| Email | `local-admin@example.com` |
| Password | `local-test-password` |

The Account is Pro and Admin. The seed script connects only to the local database, and running it again restores the password, Pro and Admin.

The database lives in `.scratch/pglite`. To start over, stop the database and delete that folder.

A sign-up, verification or password reset email is not sent. The dashboard's terminal prints where the message was saved.

### The API's local values

`DASHBOARD_URL` and `WEBSITE_URL` are in `apps/lf-core-api/wrangler.jsonc`. `.dev.vars` holds the rest, described in `apps/lf-core-api/.env.schema`:

| Name | Local value |
|---|---|
| `AUTH_SECRET` | Any random string of 32 characters or more |
| `FIREBASE_SCRYPT_SIGNER_KEY` | Any text |
| `FIREBASE_SCRYPT_SALT_SEPARATOR` | Any text |
| `FIREBASE_SCRYPT_ROUNDS` | `8` |
| `FIREBASE_SCRYPT_MEM_COST` | `14` |

The four Firebase values only check passwords moved from the old app. The website and dashboard need no `.dev.vars`.

## Deploy

A deploy needs the owner's approval. For each environment, in this order:

1. Set `AUTH_SECRET` and the four `FIREBASE_SCRYPT_*` values on the API Worker. On `test`, also set `DASHBOARD_URL` and `WEBSITE_URL` the same way. On `live` they are `vars` in `wrangler.jsonc`.
2. Deploy the API: `pnpm --filter lf-core-api deploy:test` (or `deploy:live`).
3. Deploy the dashboard: `pnpm --filter dashboard deploy:test` (or `deploy:live`). Its binding names the API Worker, which must exist.
4. Check sign-in and the rate limit.
5. Remove the secrets the dashboard Worker no longer uses.

## Checks

```bash
pnpm check    # format, lint, standards, typecheck and tests
```
