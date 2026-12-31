import { type Db, importPro } from "@repo/db";
import { z } from "zod";

import type { Listing } from "./page-owners.ts";
import type { PageImportReport } from "./report.ts";

const ProSchema = z
  .object({ isActive: z.boolean().catch(false), via: z.string().catch("default") })
  .catch({ isActive: false, via: "default" });

const ViaSchema = z.enum(["default", "patreon", "sponsor", "invited"]);

export type OwnedPage = { readonly username: string; readonly accountId: string };

type ProRecords = { [username: string]: z.core.util.JSONType };

// -----
// Pro is the Account's: it is read from the Account's own first Page. The
// record of an extra Page is never read.
// -----
function firstPages(
  owned: OwnedPage[],
  listings: Map<string, Listing>,
  accounts: Map<string, string>,
  records: ProRecords,
) {
  const own = owned.filter(({ username }) => !listings.has(username) && Object.hasOwn(records, username));
  const named = own.filter(({ username, accountId }) => username === accounts.get(accountId));
  const first = new Map<string, string>();
  for (const { accountId, username } of [...named, ...own]) {
    if (!first.has(accountId)) first.set(accountId, username);
  }
  return first;
}

export async function importAccountPro(
  db: Db,
  owned: OwnedPage[],
  listings: Map<string, Listing>,
  accounts: Map<string, string>,
  records: ProRecords,
  report: PageImportReport,
) {
  for (const [accountId, username] of firstPages(owned, listings, accounts, records)) {
    const { isActive, via } = ProSchema.parse(records[username]);
    const known = ViaSchema.safeParse(via);
    if (!known.success) {
      report.notices.push({ collection: "Pro", id: username, reason: `unknown Pro reason "${via}" left as default` });
    }
    if (await importPro(db, accountId, isActive, known.data ?? "default")) report.accounts.proChanged += 1;
  }
}
