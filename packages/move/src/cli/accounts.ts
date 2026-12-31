import { readFile } from "node:fs/promises";

import { onConnection } from "@repo/db";

import { importAccounts } from "../index.ts";

const [exportFile, connectionString] = process.argv.slice(2);
if (!exportFile || !connectionString) {
  process.stderr.write("usage: pnpm --filter @repo/move accounts <auth-export.json> <connection-string>\n");
  process.exit(2);
}

const exportText = await readFile(exportFile, "utf8");
const report = await onConnection(connectionString, (db) => importAccounts(db, exportText));
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
process.exitCode = report.failures.length > 0 ? 1 : 0;
