# ts-lf-os

A rebuild of Lynkfire, a link-in-bio product, on Cloudflare Workers and Neon. The plan is in [docs/plan.md](docs/plan.md).

## Run it locally

Needs Node 24 and pnpm 10. No Cloudflare, Neon or Firebase account is needed: the database is PGlite, images go to a simulated bucket under `.wrangler/`, and no email is sent.

Once, from a clean checkout:

```bash
pnpm install
pnpm local:setup
```

`pnpm local:setup` writes `apps/dashboard/.dev.vars` with made-up values and leaves an existing file as it is.

Then, in two terminals:

```bash
pnpm --filter @repo/db dev    # terminal 1: the database, with every migration applied
pnpm dev                      # terminal 2: the website and the dashboard
```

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

### The dashboard's local values

`DASHBOARD_URL` and `WEBSITE_URL` are in `apps/dashboard/wrangler.jsonc`. `.dev.vars` holds the rest, described in `apps/dashboard/.env.schema`:

| Name | Local value |
|---|---|
| `AUTH_SECRET` | Any random string of 32 characters or more |
| `FIREBASE_SCRYPT_SIGNER_KEY` | Any text |
| `FIREBASE_SCRYPT_SALT_SEPARATOR` | Any text |
| `FIREBASE_SCRYPT_ROUNDS` | `8` |
| `FIREBASE_SCRYPT_MEM_COST` | `14` |

The four Firebase values only check passwords moved from the old app. The website needs no `.dev.vars`.

## Checks

```bash
pnpm check    # format, lint, standards, typecheck and tests
```
