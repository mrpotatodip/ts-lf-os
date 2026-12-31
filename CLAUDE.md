# CLAUDE.md

ts-lf-os: a rebuild of Lynkfire, a link-in-bio product, on Cloudflare Workers and Neon. `AGENTS.md` links to this file.

The goal is a 1:1 copy: the same screens, URLs and user accounts. Copy the features, not the bugs. This repo is public: never put a key, user data or a weakness of the live app in a tracked file or an issue. The plan is in `docs/plan.md`.

## Sources

- Current app, read only: `~/Dev/ts-lynkfire` (website, dashboard, Cloud Functions). Never copy its keys or `.env` files here.
- Core guide: `~/Dev/elise-os`, for stack, layout and standards. Its tenant, POS and golf rules do not apply.

## Stack

As elise-os: pnpm workspace, TanStack Start and Hono on Workers, Effect 4, Zod contracts, Drizzle on Neon through Hyperdrive, better-auth. Files go in R2.

## Commands

```bash
pnpm install
pnpm dev      # pglite database on :54329, website on :3100, dashboard on :3101
pnpm check    # format, lint, standards, typecheck and tests; the pre-commit hook and CI run the same
pnpm format
```

## Rules

- Read `CODING_STANDARDS.md` and the scope file under `docs/standards/` before writing code in that scope.
- Lint before docs: a rule a tool can check goes in `oxlint.config.ts`. Never disable a rule with a directive, and never commit with `--no-verify`.
- The server decides who may change what, by user ID from the session, never by display name or client input.
- Usernames are public URLs: keep them exactly, including capital letters.
- No secret in a tracked file.
- Apps go in `apps/`, shared code in `packages/`.
- Branch names: `<project>/<type>/<description>`. PR work goes in a worktree under `.claude/worktrees/`.
