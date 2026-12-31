import { type Db, importPro } from "@repo/db";
import { z } from "zod";

import type { PageImportReport } from "./report.ts";

const ProSchema = z
  .object({ isActive: z.boolean().catch(false), via: z.string().catch("default") })
  .catch({ isActive: false, via: "default" });

const ViaSchema = z.enum(["default", "patreon", "sponsor", "invited"]);

export type OwnedPage = { readonly username: string; readonly accountId: string };

type ProRecords = { [username: string]: z.core.util.JSONType };

export type AccountPro = {
  readonly accountId: string;
  readonly username: string;
  readonly record: z.core.util.JSONType;
};

// -----
// Pro is the Account's: it is read from the Account's own first Page. The
// record of an extra Page is never read, so pass the Account's own Pages only.
// -----
export function readAccountPros(own: OwnedPage[], accounts: Map<string, string>, records: ProRecords): AccountPro[] {
  const recorded = own.filter(({ username }) => Object.hasOwn(records, username));
  const named = recorded.filter(({ username, accountId }) => username === accounts.get(accountId));
  const first = new Map<string, string>();
  for (const { accountId, username } of [...named, ...recorded]) {
    if (!first.has(accountId)) first.set(accountId, username);
  }
  return [...first].map(([accountId, username]) => ({ accountId, username, record: records[username] ?? null }));
}

export async function importAccountPro(db: Db, pros: AccountPro[], report: PageImportReport) {
  for (const { accountId, username, record } of pros) {
    const { isActive, via } = ProSchema.parse(record);
    const known = ViaSchema.safeParse(via);
    if (!known.success) {
      report.notices.push({ collection: "Pro", id: username, reason: `unknown Pro reason "${via}" left as default` });
    }
    if (await importPro(db, accountId, isActive, known.data ?? "default")) report.accounts.proChanged += 1;
  }
}
