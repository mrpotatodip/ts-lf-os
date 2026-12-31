import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { readLinks, readPage, schema } from "@repo/db";
import { createEmailVerificationToken } from "better-auth/api";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { type AppDeps, buildWorker } from "#/app";

import { noImages } from "./no-images";

const migrationsFolder = fileURLToPath(new URL("../../../../packages/db/migrations", import.meta.url));
const ORIGIN = "http://localhost";

const client = new PGlite();
const db = drizzle(client, { schema, casing: "snake_case" });

const sent: { to: string; subject: string; text: string }[] = [];

const deps: AppDeps = {
  db: (run) => run(db),
  auth: {
    url: ORIGIN,
    secret: "made-up-secret-of-thirty-two-bytes",
    firebaseScrypt: { signerKey: "", saltSeparator: "", rounds: 8, memCost: 14 },
    sendEmail: async (to, subject, text) => {
      if (to === "bounce@example.com") throw new Error("made-up delivery failure");
      sent.push({ to, subject, text });
    },
  },
  websiteUrl: "unused",
  images: noImages,
};
const worker = buildWorker(
  () => new Response("page"),
  () => deps,
);

const post = async (path: string, body: Record<string, string>, headers: Record<string, string> = {}) => {
  const response = await worker(
    new Request(`${ORIGIN}/api/${path}`, {
      method: "POST",
      headers: { origin: ORIGIN, "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
    }),
    {
      HYPERDRIVE: { connectionString: "unused" },
      EMAIL: { send: () => Promise.resolve({ messageId: "unused" }) },
      IMAGES: noImages,
      DASHBOARD_URL: ORIGIN,
      WEBSITE_URL: "unused",
      AUTH_SECRET: "unused",
      FIREBASE_SCRYPT_SIGNER_KEY: "unused",
      FIREBASE_SCRYPT_SALT_SEPARATOR: "unused",
      FIREBASE_SCRYPT_ROUNDS: "8",
      FIREBASE_SCRYPT_MEM_COST: "14",
    },
  );
  return { status: response.status, body: await response.json() };
};

const newCode = async (code: string) => {
  await db.insert(schema.inviteCodes).values({ code, hostAccountId: "host" });
  return code;
};

const signUp = (inviteCode: string, username: string, email: string) =>
  post("sign-up", { inviteCode, username, email, password: "made-up-password" });

const accountOf = (email: string) => db.select().from(schema.user).where(eq(schema.user.email, email));
const codeOf = (code: string) => db.select().from(schema.inviteCodes).where(eq(schema.inviteCodes.code, code));

beforeAll(async () => {
  await migrate(db, { migrationsFolder });
  await db.insert(schema.user).values({ id: "host", name: "host", email: "host@example.com" });
});

afterAll(async () => {
  await client.close();
});

describe("sign-up", () => {
  it("creates an Account and its first Page, and spends the Invite code", async () => {
    const answer = await signUp(await newCode("MADEUP1"), "ana", "Ana@Example.com");

    expect(answer.status).toBe(201);
    const [account] = await accountOf("ana@example.com");
    expect(account).toMatchObject({ emailVerified: false, isPro: false, isAdmin: false });
    expect(await readPage(db, "ana")).toMatchObject({ username: "ana", displayName: "ana", isPro: false });
    const links = await readLinks(db, "ana");
    expect(links.map((link) => [link.label, link.size])).toStrictEqual([
      ["Link #1", 2],
      ["Link #2", 2],
      ["Link #3", 2],
      ["Link #4", 2],
      ["Link #5", 4],
    ]);
    expect(await codeOf("MADEUP1")).toMatchObject([{ hostAccountId: "host", spentByAccountId: account?.id }]);
  });
});

describe("a refused Invite code", () => {
  it.each([
    ["unknown", "NOCODE1", "CODE_NOT_VALID", "That Invite code is not valid"],
    ["used", "USED001", "CODE_USED", "That Invite code has already been used"],
  ])("when %s, leaves no Account and no Page", async (kind, code, errorCode, message) => {
    await db
      .insert(schema.inviteCodes)
      .values({ code: "USED001", hostAccountId: "host", spentAt: new Date(), spentByAccountId: "host" })
      .onConflictDoNothing();

    const answer = await signUp(code, `${kind}_name`, `${kind}@example.com`);

    expect(answer).toStrictEqual({ status: 400, body: { data: null, error: { code: errorCode, message } } });
    expect(await accountOf(`${kind}@example.com`)).toStrictEqual([]);
    expect(await readPage(db, `${kind}_name`)).toBeUndefined();
  });
});

describe("a taken Username or email", () => {
  it.each([
    ["a Username that differs only by capitals", "Taken_Name", "new@example.com", "USERNAME_TAKEN"],
    ["an email that has an Account", "other_name", "HOST@example.com", "EMAIL_TAKEN"],
  ])("refuses %s, and keeps the Invite code", async (_, username, email, errorCode) => {
    await db
      .insert(schema.pages)
      .values({ accountId: "host", username: "Taken_Name", displayName: "Taken" })
      .onConflictDoNothing();
    const code = await newCode(`KEEP${errorCode}`);

    const answer = await signUp(code, username, email);

    expect(answer).toMatchObject({ status: 409, body: { data: null, error: { code: errorCode } } });
    expect(await accountOf("new@example.com")).toStrictEqual([]);
    expect(await readPage(db, "other_name")).toBeUndefined();
    expect(await codeOf(code)).toMatchObject([{ spentAt: null }]);
  });
});

describe("a new Username", () => {
  it("is trimmed and lowercased, with spaces as underscores", async () => {
    const answer = await signUp(await newCode("MADEUP2"), "  Bea Smith 2 ", "bea@example.com");

    expect(answer.status).toBe(201);
    expect(await readPage(db, "bea_smith_2")).toMatchObject({ username: "bea_smith_2" });
  });

  it.each([
    ["a-b", "Use only letters, numbers and _"],
    ["a.b", "Use only letters, numbers and _"],
    ["ça", "Use only letters, numbers and _"],
    ["", "Enter a Username"],
    ["a".repeat(51), "Use 50 characters or fewer"],
    ["api", "That Username is not allowed"],
    ["Register", "That Username is not allowed"],
    ["verify_email", "That Username is not allowed"],
    ["db", "That Username is not allowed"],
  ])("is refused as %j", async (username, message) => {
    const answer = await signUp("MADEUP3", username, "cal@example.com");

    expect(answer).toStrictEqual({ status: 400, body: { data: null, error: { code: "VALIDATION_ERROR", message } } });
    expect(await accountOf("cal@example.com")).toStrictEqual([]);
  });
});

describe("a sign-up request", () => {
  const valid = { inviteCode: "MADEUP4", username: "dee", email: "dee@example.com", password: "made-up-password" };

  it.each<[string, Partial<typeof valid>, string]>([
    ["no Invite code", { inviteCode: " " }, "Enter your Invite code"],
    ["a bad email", { email: "dee" }, "Enter a valid email"],
    ["a short password", { password: "seven77" }, "Use a password of 8 to 128 characters"],
  ])("with %s is refused", async (_, change, message) => {
    const answer = await post("sign-up", { ...valid, ...change });

    expect(answer).toStrictEqual({ status: 400, body: { data: null, error: { code: "VALIDATION_ERROR", message } } });
  });

  it("from another origin is refused", async () => {
    const code = await newCode("MADEUP5");

    const answer = await post("sign-up", { ...valid, inviteCode: code }, { origin: "http://elsewhere.localhost" });

    expect(answer).toMatchObject({ status: 403, body: { error: { code: "FOREIGN_ORIGIN" } } });
    expect(await codeOf(code)).toMatchObject([{ spentAt: null }]);
  });
});

const signIn = (email: string) => post("session", { email, password: "made-up-password" });

const mailedTo = (email: string) => sent.filter((mail) => mail.to === email);

const tokenMailedTo = (email: string) => {
  const address = mailedTo(email)
    .at(-1)
    ?.text.match(/http:\/\/localhost\/verify-email\?token=\S+/u)?.[0];
  return new URL(address ?? ORIGIN).searchParams.get("token") ?? "";
};

const NOT_VERIFIED = { status: 400, body: { data: null, error: { message: "Account cannot be verified." } } };

describe("email verification", () => {
  it("is asked for by email, and the link lets the Account sign in", async () => {
    const answer = await signUp(await newCode("MADEUP6"), "eve", "eve@example.com");

    expect(answer.body).toStrictEqual({ data: { emailSent: true }, error: null });
    expect(mailedTo("eve@example.com")).toHaveLength(1);
    expect((await signIn("eve@example.com")).status).toBe(403);

    const verified = await post("email-verification", { token: tokenMailedTo("eve@example.com") });

    expect(verified).toStrictEqual({ status: 201, body: { data: { ok: true }, error: null } });
    expect((await signIn("eve@example.com")).status).toBe(201);
  });

  it.each([
    ["is made up", "not-a-token"],
    ["is empty", ""],
  ])("fails with an error when the token %s", async (_, token) => {
    const answer = await post("email-verification", { token });

    expect(answer).toMatchObject(NOT_VERIFIED);
  });

  it("fails with an error when the token has expired", async () => {
    await signUp(await newCode("MADEUP7"), "fay", "fay@example.com");
    const token = await createEmailVerificationToken(deps.auth.secret, "fay@example.com", undefined, -60);

    const answer = await post("email-verification", { token });

    expect(answer).toMatchObject(NOT_VERIFIED);
    expect(await accountOf("fay@example.com")).toMatchObject([{ emailVerified: false }]);
  });

  it("can be asked for again by signing in", async () => {
    await signUp(await newCode("MADEUP8"), "gil", "gil@example.com");

    await signIn("gil@example.com");

    expect(mailedTo("gil@example.com")).toHaveLength(2);
    await post("email-verification", { token: tokenMailedTo("gil@example.com") });
    expect(await accountOf("gil@example.com")).toMatchObject([{ emailVerified: true }]);
  });

  it("still leaves the Account and Page when the email cannot be sent", async () => {
    const answer = await signUp(await newCode("MADEUP9"), "hal", "bounce@example.com");

    expect(answer).toStrictEqual({ status: 201, body: { data: { emailSent: false }, error: null } });
    expect(await readPage(db, "hal")).toMatchObject({ username: "hal" });
  });
});
