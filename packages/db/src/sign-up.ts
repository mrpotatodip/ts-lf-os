import { eq } from "drizzle-orm";

import type { Db } from "./database.ts";
import { spendInviteCode } from "./invite-code.ts";
import { account, inviteCodes, links, pages, user } from "./schema/index.ts";

export type SignUp = {
  readonly inviteCode: string;
  readonly username: string;
  readonly email: string;
  readonly passwordHash: string;
};

export type SignUpRefusal = "code-unknown" | "code-used" | "username-taken" | "email-taken";

export type SignUpOutcome = "created" | SignUpRefusal;

const FIRST_LINK_SIZES = [2, 2, 2, 2, 4];
const FIRST_LINK_IMAGE = "/default/default.png";

// -----
// Thrown inside the transaction, so a refusal takes back every row written.
// -----
class Refusal extends Error {
  readonly reason: SignUpRefusal;

  constructor(reason: SignUpRefusal) {
    super(reason);
    this.reason = reason;
  }
}

const firstLinks = (pageId: string) =>
  FIRST_LINK_SIZES.map((size, position) => ({
    pageId,
    position,
    size,
    label: `Link #${position + 1}`,
    image: FIRST_LINK_IMAGE,
  }));

// -----
// The code is checked first: only a holder of an unspent code learns whether
// a Username or an email is taken.
// -----
async function requireUnspentCode(db: Db, code: string): Promise<void> {
  const [found] = await db.select({ spentAt: inviteCodes.spentAt }).from(inviteCodes).where(eq(inviteCodes.code, code));
  if (!found) throw new Refusal("code-unknown");
  if (found.spentAt) throw new Refusal("code-used");
}

async function insertAccount(db: Db, id: string, request: SignUp): Promise<void> {
  const { username, email, passwordHash } = request;
  const made = await db
    .insert(user)
    .values({ id, name: username, email })
    .onConflictDoNothing({ target: user.email })
    .returning({ id: user.id });
  if (made.length === 0) throw new Refusal("email-taken");
  await db.insert(account).values({ id, userId: id, accountId: id, providerId: "credential", password: passwordHash });
}

export async function insertFirstPage(db: Db, accountId: string, username: string): Promise<string> {
  const [page] = await db
    .insert(pages)
    .values({ accountId, username, displayName: username, isPrimary: true })
    .onConflictDoNothing()
    .returning({ id: pages.id });
  if (!page) throw new Refusal("username-taken");
  await db.insert(links).values(firstLinks(page.id));
  return page.id;
}

export type FirstPageOutcome = { readonly id: string } | "has-page" | "username-taken";

// -----
// A moved Account can have no Page. It gets the one a new Account starts with,
// tagged as the current app tags it.
// -----
export async function addFirstPage(db: Db, accountId: string, username: string): Promise<FirstPageOutcome> {
  try {
    return await db.transaction(async (tx) => {
      const [own] = await tx.select({ id: pages.id }).from(pages).where(eq(pages.accountId, accountId)).limit(1);
      if (own) return "has-page";
      const id = await insertFirstPage(tx, accountId, username);
      await tx
        .update(pages)
        .set({ tag: `@${username}` })
        .where(eq(pages.id, id));
      return { id };
    });
  } catch (error) {
    if (error instanceof Refusal && error.reason === "username-taken") return "username-taken";
    throw error;
  }
}

export async function signUp(db: Db, request: SignUp): Promise<SignUpOutcome> {
  const id = crypto.randomUUID();
  try {
    await db.transaction(async (tx) => {
      await requireUnspentCode(tx, request.inviteCode);
      await insertAccount(tx, id, request);
      await insertFirstPage(tx, id, request.username);
      if (!(await spendInviteCode(tx, request.inviteCode, id))) throw new Refusal("code-used");
    });
    return "created";
  } catch (error) {
    if (error instanceof Refusal) return error.reason;
    throw error;
  }
}
