import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import { LOCAL_DATABASE_URL, LOCAL_HOST, LOCAL_PORT } from "../local-database.ts";

const dataDir = fileURLToPath(new URL("../../../../.scratch/pglite", import.meta.url));
mkdirSync(dataDir, { recursive: true });
const db = new PGlite(dataDir);
await migrate(drizzle(db), { migrationsFolder: fileURLToPath(new URL("../../migrations", import.meta.url)) });
await new PGLiteSocketServer({ db, port: LOCAL_PORT, host: LOCAL_HOST, maxConnections: 10 }).start();
process.stdout.write(`dev database on ${LOCAL_DATABASE_URL}\n`);
