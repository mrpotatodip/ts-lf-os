import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createInviteCode, spendInviteCode } from "../invite-code.ts";
import * as schema from "../schema/index.ts";

const client = new PGlite();
const db = drizzle(client, { schema, casing: "snake_case" });

beforeAll(async () => {
  await migrate(db, { migrationsFolder: fileURLToPath(new URL("../../migrations", import.meta.url)) });
  await db
    .insert(schema.user)
    .values(["host", "first", "second"].map((id) => ({ id, name: id, email: `${id}@example.com` })));
}, 60_000);

afterAll(async () => {
  await client.close();
});

describe("an Invite code", () => {
  it("is spent once, and keeps who spent it", async () => {
    await createInviteCode(db, "MADEUP1", "host");

    expect(await spendInviteCode(db, "MADEUP1", "first")).toBe(true);
    expect(await spendInviteCode(db, "MADEUP1", "second")).toBe(false);

    expect(await db.select().from(schema.inviteCodes)).toMatchObject([{ spentByAccountId: "first" }]);
  });

  it("is refused when unknown", async () => {
    expect(await spendInviteCode(db, "MADEUP2", "first")).toBe(false);
  });
});
