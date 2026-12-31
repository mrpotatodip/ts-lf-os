import { readFile } from "node:fs/promises";

import { onConnection } from "@repo/db";

import { importPages } from "../index.ts";

const [exportFile, connectionString, resolutionsFile] = process.argv.slice(2);
if (!exportFile || !connectionString) {
  process.stderr.write(
    "usage: pnpm --filter @repo/move pages <firestore-export.json> <connection-string> [resolutions.json]\n",
  );
  process.exit(2);
}

const exportText = await readFile(exportFile, "utf8");
const resolutions = resolutionsFile ? await readFile(resolutionsFile, "utf8") : "{}";
const report = await onConnection(connectionString, (db) => importPages(db, exportText, resolutions));
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
process.exitCode = report.failures.length > 0 || report.clashes.length > 0 ? 1 : 0;
