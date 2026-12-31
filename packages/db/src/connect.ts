import { drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";

import type { Db } from "./database.ts";
import * as schema from "./schema/index.ts";

export async function onConnection<Result>(
  connectionString: string,
  run: (db: Db) => Promise<Result>,
): Promise<Result> {
  const client = new Client({ connectionString });
  client.on("error", () => undefined);
  await client.connect();
  try {
    return await run(drizzle(client, { schema, casing: "snake_case" }));
  } finally {
    await client.end();
  }
}
