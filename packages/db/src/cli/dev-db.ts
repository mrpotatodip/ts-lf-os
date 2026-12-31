import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

const PORT = 54329;

const dataDir = fileURLToPath(new URL("../../../../.scratch/pglite", import.meta.url));
mkdirSync(dataDir, { recursive: true });
const db = new PGlite(dataDir);
await migrate(drizzle(db), { migrationsFolder: fileURLToPath(new URL("../../migrations", import.meta.url)) });
await new PGLiteSocketServer({ db, port: PORT, host: "127.0.0.1", maxConnections: 10 }).start();
process.stdout.write(`dev database on postgres://postgres:postgres@127.0.0.1:${PORT}/postgres\n`);
