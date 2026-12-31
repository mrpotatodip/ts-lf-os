import { writeFile } from "node:fs/promises";
import { text } from "node:stream/consumers";

import { exportFirestore } from "../index.ts";

const [projectId, exportFile] = process.argv.slice(2);
if (!projectId || !exportFile || process.stdin.isTTY) {
  process.stderr.write(
    "usage: gcloud auth print-access-token | pnpm --filter @repo/move firestore <project-id> <export.json>\n",
  );
  process.exit(2);
}

const accessToken = (await text(process.stdin)).trim();
const exported = await exportFirestore(fetch, projectId, accessToken);
await writeFile(exportFile, exported, { flag: "wx", mode: 0o600 });
