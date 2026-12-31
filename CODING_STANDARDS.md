# Coding Standards

Reviewers read [General](docs/standards/general.md) and the scope files that match the change. Agents writing code read them first too.

## Scopes

| Scope | Applies to |
|---|---|
| [General](docs/standards/general.md) | All code in every app and package |
| [Hono JS](docs/standards/hono.md) | Route code in the API |
| [React](docs/standards/react.md) | The website and dashboard on TanStack Start |
| [Worker frontend](docs/standards/worker-frontend.md) | The web apps and the API on Workers |
| [Contracts](docs/standards/contracts.md) | Zod schemas shared by the API and the web apps |
| [Shared packages](docs/standards/shared-packages.md) | Libraries under `packages/` that apps import |
| [Effect](docs/standards/effect.md) | Code written with Effect 4 |
| [Database](docs/standards/database.md) | Schema and migrations |
| [Env](docs/standards/env.md) | `.env.schema` files and env vars |

Each scope is its own file under `docs/standards/` with one top-level `#` heading, and every section heading inside it starts with the scope name. Add a new scope as its own file and a row in this table.

Env and Shared packages are copied from elise-os and still name its files, tenants and modules. Follow the pattern, not the names. Fit a file to this repo when the first code in its scope lands, and remove it from `SKIPPED_DOCS` in the same change.

A rule that names a file or a function names one that exists. `scripts/check-standards.mjs` runs in `pnpm check` and the pre-commit hook. A name that is only an example goes on the script's `EXAMPLES` list.

## Rule tags

Every rule starts with a tag saying where it comes from:

- **`[Lint]`**: a lint rule enforces it. The rule name follows.
- **`[House]`**: a convention of this codebase that needs judgment, so a reviewer checks it.
