# Spec: copy Lynkfire to Cloudflare Workers and Neon

Status: ready for agent. Terms are in `GLOSSARY.md`.

## Problem Statement

Creators rely on their Lynkfire Page, but the product behind it is hard to change. Several features are broken. The code is split between hosting, database, login, files and functions that no longer match what is in the repository.

## Solution

The same product, at the same addresses, with the same screens, Accounts and passwords, rebuilt on Cloudflare Workers, Neon and R2. The server checks every change. Known bugs are fixed, not copied. Creators notice one thing: they sign in again once.

## User Stories

### Visitor

1. As a visitor, I want to open `lynkfire.com/username` and see the creator's Page, so that I can find their work.
2. As a visitor, I want a Username to work with any capitalisation, so that a typed address still opens the Page.
3. As a visitor, I want a clear "not found" screen for an unknown Username, so that I do not see a crash.
4. As a visitor, I want to see the avatar, cover, display name, tag and bio, so that I know whose Page it is.
5. As a visitor, I want avatars and covers with several images to rotate as they do today, so that the Page looks the same.
6. As a visitor, I want to open the longer "about" text, so that I can learn more.
7. As a visitor, I want Links in their chosen sizes, order, colours and animations, so that the layout matches the creator's design.
8. As a visitor, I want text blocks, section headings and multi-image blocks, so that the Page is complete.
9. As a visitor, I want scheduled Links and Mallow countdowns to behave by their start and end times, so that I see current drops.
10. As a visitor, I want Links to open the right place and never run a script, so that browsing a Page is safe.
11. As a visitor, I want the creator's background and theme, with a dark and light toggle, so that the Page reads as intended.
12. As a visitor, I want to share a Page to Twitter or copy its address, so that I can pass it on.
13. As a visitor, I want Pro, Patreon, sponsor, invited, Mallow and Drip badges, so that I see the creator's status.
14. As a visitor, I want link previews to show the creator's title, description and image, so that a shared address looks right.
15. As a visitor, I want the home page as it is today, so that I can learn about Lynkfire and start.

### Account

16. As a new creator, I want to sign up with a Username, email, password and Invite code, so that I get a Page.
17. As a new creator, I want to be told when a Username is taken or not allowed, so that I can choose another.
18. As a new creator, I want to verify my email, and to see an error when verification fails, so that I know where I stand.
19. As a creator, I want to sign in only with a verified email, so that my Account is mine.
20. As an existing creator, I want my old password to work, so that I do not have to reset it.
21. As a creator, I want to reset a forgotten password by email, with the new password hidden as I type, so that I can get back in.
22. As a creator, I want to sign out, so that a shared computer is safe.

### Editing a Page

23. As a creator, I want to add, edit, reorder, hide and delete Links, so that my Page stays current.
24. As a creator, I want to choose a Link's size, type, label, description, colours, animation and schedule, so that I control its look.
25. As a creator, I want to upload one or several images for a Link, avatar or cover, so that my Page shows my work.
26. As a creator, I want to set background image and colour, theme and screen width, so that the Page matches my style.
27. As a creator, I want to edit my display name, bio and about text, so that visitors know me.
28. As a creator, I want to add my Mallow and Drip names, so that the badges and Links appear.
29. As a creator, I want to preview my Page while editing, so that I see changes before visitors do.
30. As a creator, I want to be the only one who can change my Page, so that nobody can deface it.

### Pro

31. As a Pro creator, I want my own logo and favicon, so that the Page carries my brand.
32. As a Pro creator, I want my own page title and description, and to see them applied, so that shared links show my words.
33. As a Pro creator, I want to choose fonts for Username, bio and Links, so that the Page looks like mine.
34. As a Pro creator, I want to add my Google Analytics ID, so that I can count visits.
35. As a Pro creator, I want to add another Page copied from one of mine, so that I can run a second project.
36. As a Pro creator, I want every Page I own to have Pro, so that extra Pages work the same.
37. As a creator without Pro, I want Pro screens to say they are Pro only, so that I know why I cannot use them.

### Admin

38. As an Admin, I want to search Accounts, so that I can help a creator.
39. As an Admin, I want to turn Pro on or off with its reason (Patreon, sponsor, invited), so that the right badge shows.
40. As an Admin, I want to create Invite codes, so that I can bring in creators.
41. As an Admin, I want nobody else to reach the admin screen or its data, so that the product stays safe.

### Owner

42. As the owner, I want every Account, Page, image and unused Invite code moved, so that nothing a creator sees is lost.
43. As the owner, I want the move to be repeatable, so that I can rehearse it and run it again at the switch.
44. As the owner, I want a report of counts and anything that failed to move, so that I can trust the result.
45. As the owner, I want to test on a separate domain before switching, so that live creators are not affected.
46. As the owner, I want to switch both domains in one step and keep the old system read only, so that I can go back.

## Implementation Decisions

- Two Workers: the public website, and the dashboard with its API. Both use one database package. Both apps use TanStack Start (ADR 0001).
- The API is Hono with Effect 4. Request and response shapes are Zod contracts in one shared package.
- Postgres on Neon through Hyperdrive, with Drizzle. Separate test and live environments.
- Main entities: Account, Page, Link, Invite code, invitation record. A Page belongs to one Account. Pro, its reason and the Admin flag belong to the Account. A new Page's Username is unique without regard to capitals. Moved Usernames that differ only by capitals all stay: an exact match opens its own Page, and another capitalisation works when only one matches.
- Ownership is checked on the server from the session's Account ID. Input never names the owner.
- Login is better-auth with email and password. Imported Firebase password hashes are verified with Firebase's scrypt parameters.
- Sign-up is one server operation: check the Invite code and Username, create the Account and first Page, spend the code.
- Existing Usernames keep their spelling. New ones use lowercase letters, numbers and `_`, and a reserved list blocks names that clash with routes.
- Link addresses accept only web, mail and phone schemes. Creator-controlled CSS, fonts and analytics IDs are validated against what the editor can produce.
- Images go to R2. The server checks owner, type and size. Stored image addresses are rewritten during the move.
- Email is sent from `@lynkfire.com` with Cloudflare Email Service.
- The move reads a Firebase Auth export, a Firestore export and the storage files. It moves only fields a screen reads or writes and keeps the full export as a backup.
- No delete Page or delete Account button. No payments.

## Testing Decisions

- A good test checks what a person or the system can observe: the response to a request, or the rows a move produces. It does not check internal calls.
- Seam 1: the HTTP boundary of each Worker, run against an in-process Postgres. It covers who may change what, sign-up, Pro, admin, Username rules and Page rendering data.
- Seam 2: the move scripts, from sample export files to database rows. It covers field mapping, Username clashes, image address rewrites and running twice.
- Prior art: elise-os tests its database package against pglite.
- The current app has no tests, so nothing is pinned. Sameness is checked by comparing old and new Pages for a sample of creators on the test domain.

## Out of Scope

- NFT and Solana functions and scheduled snapshots.
- Hunt.
- Unrelated data in the current database.
- Bitly click counts.
- Payments, self-service deletion, shared Pages and new features.

## Further Notes

- Production has functions with no source in the repository. Confirm none serves a feature in scope.
- Check Username clashes by capitals in the live data before relying on the uniqueness rule.
- Check the current limits of Cloudflare Email Service before building.
