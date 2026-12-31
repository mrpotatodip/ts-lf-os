import { fileURLToPath } from "node:url";

import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";

const connectionString = process.argv[2];
if (!connectionString) {
  process.stderr.write("usage: pnpm --filter @repo/db db:migrate <connection-string>\n");
  process.exit(2);
}

const client = new Client({ connectionString });
await client.connect();
try {
  await migrate(drizzle(client), {
    migrationsFolder: fileURLToPath(new URL("../../migrations", import.meta.url)),
  });
} finally {
  await client.end();
}
