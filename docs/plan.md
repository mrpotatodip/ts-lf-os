# Plan

## Scope of version 1

"1:1" means the same screens, URLs and features for users, with known bugs fixed, not copied.

In:

- Marketing home page, public profile page, login, page and link editor, Pro branding, multiple profiles, admin.
- Mallow and Drip links and badges on profile pages.
- All existing accounts and their pages, with the same usernames and passwords.

Out:

- NFT and Solana functions and the scheduled snapshots.
- Hunt (beta).
- Unrelated data in the current database.

## Rules of the product

Terms are in `GLOSSARY.md`.

- One Account owns each Page. Pages are not shared between people.
- Pro is per Account, set by an admin, with no expiry and no payments.
- Sign-up needs a single-use invite code, checked by the server.
- Existing usernames stay as they are and resolve with any capitalisation. New ones use lowercase letters, numbers and `_`. Existing ones that differ only by capitals all stay, and an exact match opens its own Page.
- No delete Page or delete Account button. An admin handles requests by hand.
- Admin is a flag on an Account, set in the database. One admin screen: search Accounts, set Pro, create invite codes.
- The home page is copied as it is.

## Data

- Move only what a screen reads or writes. Keep a full Firestore export as a backup.
- Move unused invite codes and the record of who invited whom.
- Drop the Bitly click counts. Keep each owner's Google Analytics ID.
- Everyone signs in again once after the switch, with the same password.

## Shape

- Three Workers: the public website, the dashboard, and its API, which the dashboard reaches over a service binding (ADR 0002). The website and the API use one database package.
- Email from `@lynkfire.com` through Cloudflare Email Service. Check its limits before building.
- Code lives in a public GitHub repo, `mrpotatodip/ts-lf-os`.

## What replaces what

| Now | New |
|---|---|
| Netlify | Cloudflare Workers |
| Next.js | TanStack Start (ADR 0001) |
| Firestore | Neon (Postgres) through Hyperdrive |
| Firebase Auth | better-auth, data in Neon |
| Firebase Storage | Cloudflare R2 |
| Cloud Functions | Workers API (Hono) |
| Firebase emails | Cloudflare Email Service |
| Netlify DNS | Cloudflare DNS |

## Phases

0. Before the switch, finish the private maintenance of the current app.
1. Set up the workspace, with separate test and live environments.
2. Design the database.
3. Login: sign up, email verification, password reset, invite codes, imported Firebase password hashes.
4. API: all reads and writes, with Pro, admin and multi-profile checks on the server.
5. Website first, then dashboard, with the current design.
6. Move data with scripts that can run again safely: users, Firestore, images. Update image links.
7. Test side by side on a test domain.
8. Switch over in one step on `lynkfire.com` and `dashboard.lynkfire.com`: pause edits, final copy, copy all DNS records, point the domains.
9. Keep the old system read only for a few weeks.
