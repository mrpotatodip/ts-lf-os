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
4. Move the Accounts: `pnpm --filter @repo/move accounts <auth.json> <connection-string>`.
5. Move the Pages: `pnpm --filter @repo/move pages <firestore.json> <connection-string> [resolutions.json]`.

A script exits with 1 when something was left out. Read its report.

## The Firestore export file

One JSON object with `Profile`, `Pro`, `Roles`, `Codes` and `Referal`. Each maps a document ID to its fields as plain JSON values, with times as ISO 8601 strings.

## Usernames that differ only by capitals

Neither Page moves until the owner answers. The report lists them under `clashes`. Write the answers to a file and run step 5 again with it:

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
| `failures` | A record that did not move, and why |
| `clashes`, `dropped` | Usernames waiting for an answer, or left out by one |
| `notices` | A value that was replaced or looks wrong |

## When to run

The move takes each Page from the export, so it replaces edits made to a moved Page in the new app. Run it for rehearsals and for the final copy, never after the switch. Image addresses are copied as they are, so run the image move again after this one.
