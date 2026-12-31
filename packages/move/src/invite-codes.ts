import { type Db, importInviteCode, removeUnspentInviteCode } from "@repo/db";
import { z } from "zod";

import type { PageImportReport } from "./report.ts";

const MomentSchema = z.coerce.date().optional().catch(undefined);

const CodeSchema = z
  .object({ uid: z.string().catch(""), isActive: z.boolean().catch(true), created: MomentSchema })
  .catch({ uid: "", isActive: true });

const InvitationSchema = z
  .object({ host: z.string().catch(""), client: z.string().catch(""), created: MomentSchema })
  .catch({ host: "", client: "" });

type Documents = { [code: string]: z.core.util.JSONType };

// -----
// Holds where the codes go, for the two kinds of record that name them.
// -----
export function inviteCodeImporter(db: Db, accounts: Map<string, string>, report: PageImportReport) {
  const importInvitations = async (codes: Documents, invitations: Documents) => {
    for (const [code, record] of Object.entries(invitations)) {
      const { host, client, created } = InvitationSchema.parse(record);
      if (!accounts.has(host) || !accounts.has(client)) {
        const reason = accounts.has(host) ? "no Account for the invited creator" : "no host Account";
        report.failures.push({ collection: "Referal", id: code, reason });
        continue;
      }
      const createdAt = CodeSchema.parse(codes[code]).created ?? created ?? new Date();
      const spent = { accountId: client, at: created ?? createdAt };
      report.inviteCodes[await importInviteCode(db, { code, hostAccountId: host, createdAt, spent })] += 1;
    }
  };

  // -----
  // The current app marks a used code with `isActive: true`.
  // -----
  return async (codes: Documents, invitations: Documents) => {
    await importInvitations(codes, invitations);
    for (const [code, record] of Object.entries(codes)) {
      if (Object.hasOwn(invitations, code)) continue;
      const { uid, isActive: isUsed, created } = CodeSchema.parse(record);
      if (isUsed) {
        if (await removeUnspentInviteCode(db, code)) report.inviteCodes.removed += 1;
        continue;
      }
      if (!accounts.has(uid)) {
        report.failures.push({ collection: "Codes", id: code, reason: "no host Account" });
        continue;
      }
      const imported = { code, hostAccountId: uid, createdAt: created ?? new Date(), spent: undefined };
      report.inviteCodes[await importInviteCode(db, imported)] += 1;
    }
  };
}
