import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { account, schema, user } from "@repo/db";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { importAccounts } from "../index.ts";

const migrationsFolder = fileURLToPath(new URL("../../../db/migrations", import.meta.url));

const open = () => {
  const client = new PGlite();
  return { client, db: drizzle(client, { schema, casing: "snake_case" }) };
};

let test: ReturnType<typeof open>;

beforeEach(async () => {
  test = open();
  await migrate(test.db, { migrationsFolder });
});

afterEach(async () => {
  await test.client.close();
});

const ANA = {
  localId: "uid-ana",
  email: "Ana@Example.com",
  emailVerified: true,
  passwordHash: "aGFzaC1hbmE=",
  salt: "c2FsdC1hbmE=",
  displayName: "AnaArt",
  createdAt: "1650000000000",
};

const exportOf = (...users: Record<string, string | boolean>[]) => JSON.stringify({ users });

const accounts = () => test.db.select().from(user).orderBy(user.id);
const passwords = () => test.db.select().from(account).orderBy(account.userId);

describe("the Account move", () => {
  it("makes an Account with its old ID, password hash and date", async () => {
    await importAccounts(test.db, exportOf(ANA));

    expect(await accounts()).toMatchObject([
      {
        id: "uid-ana",
        email: "ana@example.com",
        emailVerified: true,
        name: "AnaArt",
        createdAt: new Date("2022-04-15T05:20:00.000Z"),
      },
    ]);
    expect(await passwords()).toMatchObject([
      { userId: "uid-ana", providerId: "credential", password: "firebase$c2FsdC1hbmE=$aGFzaC1hbmE=" },
    ]);
  });

  it("changes nothing when run again", async () => {
    await importAccounts(test.db, exportOf(ANA));
    const first = [await accounts(), await passwords()];

    const report = await importAccounts(test.db, exportOf(ANA));

    expect([await accounts(), await passwords()]).toStrictEqual(first);
    expect(report).toMatchObject({ total: 1, created: 0, updated: 0, unchanged: 1 });
  });

  it("reports the counts and each entry that did not move, and moves the rest", async () => {
    const noPassword = { localId: "uid-ben", email: "ben@example.com", emailVerified: true };
    const noEmail = { localId: "uid-cy" };
    const disabled = { ...ANA, localId: "uid-dee", email: "dee@example.com", disabled: true };
    const sameEmail = { ...ANA, localId: "uid-eli", email: "ANA@example.com" };
    const noId = { email: "fay@example.com" };

    const report = await importAccounts(test.db, exportOf(ANA, noPassword, noEmail, disabled, sameEmail, noId));

    expect(report).toStrictEqual({
      total: 6,
      created: 2,
      updated: 0,
      unchanged: 0,
      withoutPassword: 1,
      failures: [
        { entry: 3, localId: "uid-cy", reason: "no email" },
        { entry: 4, localId: "uid-dee", reason: "disabled" },
        { entry: 5, localId: "uid-eli", reason: "email belongs to another Account" },
        { entry: 6, localId: null, reason: "not a user record" },
      ],
    });
    expect((await accounts()).map((row) => row.id)).toStrictEqual(["uid-ana", "uid-ben"]);
    expect((await passwords()).map((row) => row.userId)).toStrictEqual(["uid-ana"]);
  });

  it("takes a newer password and verification from a later export", async () => {
    await importAccounts(test.db, exportOf({ ...ANA, emailVerified: false }));

    const report = await importAccounts(test.db, exportOf({ ...ANA, passwordHash: "bmV3" }));

    expect(report).toMatchObject({ created: 0, updated: 1, unchanged: 0 });
    expect(await accounts()).toMatchObject([{ emailVerified: true }]);
    expect(await passwords()).toMatchObject([{ password: "firebase$c2FsdC1hbmE=$bmV3" }]);
  });

  it("keeps a password and verification set after the move", async () => {
    await importAccounts(test.db, exportOf(ANA));
    await test.db.update(account).set({ password: "scrypt$set$here" });

    await importAccounts(test.db, exportOf({ ...ANA, emailVerified: false, passwordHash: "b2xk" }));

    expect(await accounts()).toMatchObject([{ emailVerified: true }]);
    expect(await passwords()).toMatchObject([{ password: "scrypt$set$here" }]);
  });

  it.each([
    ['{"admin":true}', true],
    ['{"admin":false}', false],
    ['{"admin":"true"}', false],
    ['{"other":true}', false],
    ["not JSON", false],
  ])("gives Admin by the custom claim %s: %s", async (customAttributes, isAdmin) => {
    await importAccounts(test.db, exportOf({ ...ANA, customAttributes }));

    expect(await accounts()).toMatchObject([{ isAdmin }]);
  });

  it.each([
    ["grants", "{}", '{"admin":true}', true],
    ["takes away", '{"admin":true}', "{}", false],
  ])("%s Admin from a later export", async (_change, before, after, isAdmin) => {
    await importAccounts(test.db, exportOf({ ...ANA, customAttributes: before }));

    const report = await importAccounts(test.db, exportOf({ ...ANA, customAttributes: after }));

    expect(report).toMatchObject({ updated: 1, unchanged: 0 });
    expect(await accounts()).toMatchObject([{ isAdmin }]);
  });

  it("refuses a file that is not an Auth export", async () => {
    await expect(importAccounts(test.db, '{"accounts":[]}')).rejects.toThrow("not a Firebase Auth export");
  });
});
