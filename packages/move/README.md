# Move

Scripts that move data from the current app to Neon. They are safe to run again. Everything they read or write holds user data: keep it outside this repo.

`pnpm --filter` runs a script inside `packages/move`, so give every file as an absolute path.

## Order

1. Back up the whole database: `gcloud firestore export gs://<backup-bucket> --project <project-id>`. The scripts cannot read this format. It is the backup.
2. Export the Accounts: `firebase auth:export <auth.json> --format=json --project <project-id>`.
3. Export the collections the move reads:

   ```bash
   gcloud auth print-access-token | pnpm --filter @repo/move firestore <project-id> <firestore.json>
   ```

   The script only reads. It writes a new file, readable by you only, and refuses to overwrite one.
4. Move the Accounts: `pnpm --filter @repo/move accounts <auth.json> <connection-string>`. An Account is an Admin when its custom claims hold `admin: true`, and a later run follows the export.
5. Move the Pages: `pnpm --filter @repo/move pages <firestore.json> <connection-string> [resolutions.json]`.
6. Estimate the image copy: `pnpm --filter @repo/move images estimate <settings.json>`. Show the result to the owner and get an answer.
7. Copy the images: `pnpm --filter @repo/move images copy <settings.json>`.

A script exits with 1 when something was left out. Read its report.

## The images

The settings file holds keys. Keep it outside this repo, readable by you only (`chmod 600`):

```json
{
  "connectionString": "",
  "firebaseBucket": "",
  "r2AccountId": "",
  "r2Bucket": "",
  "r2AccessKeyId": "",
  "r2SecretAccessKey": ""
}
```

- `firebaseBucket` is the bucket's name, without `gs://`.
- The R2 keys come from an R2 API token with Object Read & Write on that one bucket.
- The script gets Google access tokens from `gcloud auth print-access-token`, so sign in with `gcloud auth login` as someone who may list and read the bucket. It only reads from Google.

`estimate` lists both buckets and reads the database. It downloads and writes nothing. `copy` copies only the images a Page or Link still shows, then rewrites the stored addresses. Keep the old Firebase bucket: it is the backup of every other file. After a stop or a failure, run it again: it downloads only what R2 does not hold, and a changed file gets a new key.

The report holds Usernames and file addresses, so keep it outside this repo.

| Key | Meaning |
|---|---|
| `files`, `toDownload`, `shownByNoPage` | Estimate: counts and bytes. A file in `shownByNoPage` is not copied |
| `egressUsd` | Estimate: the Google egress for `toDownload` |
| `copied`, `alreadyCopied`, `rewritten` | Counts |
| `missing` | A Page shows a file the Firebase bucket does not hold |
| `firebaseAddresses` | An address that still points at Firebase after the copy. A Link's own address is listed and never changed |
| `skipped` | A file that was not copied: a shown file that is not a JPEG, PNG, GIF or WebP image |
| `failures` | A file that could not be downloaded or stored. Run again |

## Cost of the copy

Worked out on 2026-12-31 from list prices, for the whole bucket of 92 GB. Only shown files are copied, so these figures are the ceiling. `estimate` gives the figure for the real files.

| Cost | Amount |
|---|---|
| Google egress, once | about US$10 to US$11 (92 GB as 85.7 or 92 GiB at US$0.12 per GiB) |
| The same, downloading to Australia | about US$16 to US$17 (US$0.19 per GiB) |
| Google operations, once | cents: US$0.005 per 1,000 listings, US$0.0004 per 1,000 downloads |
| R2 uploads and ingress | nothing below 1,000,000 uploads a month |
| R2 storage, each month | about US$1.23 (82 GB above the free 10 GB at US$0.015), US$1.52 at US$0.0185 |
| R2 egress | nothing |

A rehearsal into another R2 bucket downloads everything again, so it costs the egress again. R2's US$0.0185 rate applies to new subscriptions from 2027-01-01 and to existing pay-as-you-go ones from 2027-03-15.

Prices: [Google Cloud Storage](https://cloud.google.com/storage/pricing), [Firebase](https://firebase.google.com/pricing) and [R2](https://developers.cloudflare.com/r2/pricing/).

## The Firestore export file

One JSON object with `Profile`, `Pro`, `Roles`, `Codes` and `Referal`. Each maps a document ID to its fields as plain JSON values, with times as ISO 8601 strings.

## Usernames that differ only by capitals

All of them move and keep their spelling. An exact address opens its own Page. Another capitalisation opens a Page only when a single one matches it. No new Page can take any of the spellings.

To rename or leave out a Page, write the answers to a file and pass it to step 5. An answer that gives a Page a spelling of another is listed under `clashes`, and neither Page moves until it is changed.

```json
{ "SomeName": "some_name_2", "OtherName": null }
```

A key is the Username as exported. A string is the new Username (lowercase letters, numbers and `_`). `null` leaves the Page out. A Username not named keeps its spelling.

## What the report lists

| Key | Meaning |
|---|---|
| `pages`, `inviteCodes`, `accounts` | Counts |
| `changedAddresses` | A Link address that was completed, for example with `https://` |
| `refusedAddresses` | A Link address that was left off: not a web, mail or phone address |
| `unofferedSizes` | A moved Link whose size the editor does not offer. It moves as it is; saving it in the editor changes the size |
| `failures` | A record that did not move, and why |
| `clashes`, `dropped` | Usernames waiting for an answer, or left out by one |
| `notices` | A value that was replaced or looks wrong |

## When to run

The move takes each Page from the export, so it replaces edits made to a moved Page in the new app. Run it for rehearsals and for the final copy, never after the switch. Image addresses are copied as they are, so run `images copy` again after this one.
