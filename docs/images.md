# Images

Uploaded and moved images are objects in one R2 bucket for each environment. The API and the website Workers bind it as `IMAGES`: the API writes and deletes, the website reads.

| Environment | Bucket |
|---|---|
| local | `ts-lf-os-images-local`, simulated under `.wrangler/state` and shared by the local Workers |
| test | `ts-lf-os-images-test` |
| live | `ts-lf-os-images-live` |

## Layout

- Key: `pages/{pageId}/{name}.{ext}`, where `ext` is `jpg`, `png`, `gif` or `webp`. `ImageKeySchema` in `@repo/contracts` is the rule.
- `pageId` is the Page the file was uploaded for. A copied Page may show a file under another Page's key.
- `name` is `{slot}-{random UUID}`. The slots in use are `avatar`, `cover` and `link`. Logo, favicon and background uploads use `logo`, `favicon` and `background`.
- A moved file's `name` is `{slot}-{UUID from its old path}-{12 characters from its content}`. `pageId` is the Page whose Username names its old folder, else the first Page that shows it.
- The move copies only a file a Page or Link still shows. The old Firebase bucket stays as the backup.
- Stored in the database: `/-/images/{key}` (`IMAGE_PATH` and the key). It is relative, so the same rows work on every domain.
- The object's `httpMetadata.contentType` is set from the file's first bytes. The website answers with it.

## Rules

- **Never write a key twice.** The website lets browsers keep a file for a year. A changed image gets a new key. A script that must run again, such as the move, derives `name` from the source file and its content, so an unchanged file keeps its key.
- **Delete only an unused file.** `releaseImage` deletes an object when no Page or Link names it. A new column that holds an image address must be added to `isImageUsed` in `@repo/db`, or its files can be deleted while shown.
- An upload is under 2.1 MB (`MAX_IMAGE_BYTES`). The dashboard scales a larger picture down until it fits; a GIF is sent as it is, so a larger one is refused. Moved files are not uploads and keep their size.

## Serving

The website Worker answers `GET /-/images/{key}` from the bucket. The bucket is private: no `r2.dev` address and no custom domain.
