import { type Db, importAccount, toImportedPasswordHash } from "@repo/db";
import { z } from "zod";

const ExportSchema = z.object({ users: z.array(z.json()) });

const UserSchema = z.object({
  localId: z.string().min(1),
  email: z.string().optional(),
  emailVerified: z.boolean().default(false),
  passwordHash: z.string().optional(),
  salt: z.string().optional(),
  displayName: z.string().default(""),
  createdAt: z.coerce.number().optional(),
  disabled: z.boolean().default(false),
  customAttributes: z.string().default("{}"),
});

const AdminClaimSchema = z.object({ admin: z.literal(true) });

function holdsAdminClaim(customAttributes: string): boolean {
  try {
    return AdminClaimSchema.safeParse(JSON.parse(customAttributes)).success;
  } catch {
    return false;
  }
}

export type ImportFailure = { readonly entry: number; readonly localId: string | null; readonly reason: string };

export type ImportReport = {
  total: number;
  created: number;
  updated: number;
  unchanged: number;
  withoutPassword: number;
  failures: ImportFailure[];
};

function parseExport(exportText: string) {
  const parsed = ExportSchema.safeParse(JSON.parse(exportText));
  if (!parsed.success) throw new Error("This file is not a Firebase Auth export", { cause: parsed.error });
  return parsed.data.users;
}

export async function importAccounts(db: Db, exportText: string): Promise<ImportReport> {
  const users = parseExport(exportText);
  const report: ImportReport = {
    total: users.length,
    created: 0,
    updated: 0,
    unchanged: 0,
    withoutPassword: 0,
    failures: [],
  };
  for (const [index, record] of users.entries()) {
    const entry = index + 1;
    const fail = (localId: string | null, reason: string) => report.failures.push({ entry, localId, reason });
    const parsed = UserSchema.safeParse(record);
    if (!parsed.success) {
      fail(null, "not a user record");
      continue;
    }
    const { localId, email, emailVerified, passwordHash, salt, displayName, createdAt, disabled, customAttributes } =
      parsed.data;
    if (!email) {
      fail(localId, "no email");
      continue;
    }
    if (disabled) {
      fail(localId, "disabled");
      continue;
    }
    const password = passwordHash && salt ? toImportedPasswordHash(salt, passwordHash) : undefined;
    const outcome = await importAccount(db, {
      id: localId,
      email: email.toLowerCase(),
      emailVerified,
      name: displayName,
      isAdmin: holdsAdminClaim(customAttributes),
      createdAt: createdAt === undefined ? new Date() : new Date(createdAt),
      passwordHash: password,
    });
    if (outcome === "email-taken") {
      fail(localId, "email belongs to another Account");
      continue;
    }
    report[outcome] += 1;
    if (!password) report.withoutPassword += 1;
  }
  return report;
}
