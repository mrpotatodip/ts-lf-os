import { LinkSizeSchema } from "@repo/contracts";
import { type Db, importPage, readAccountNames } from "@repo/db";

import { importAccountPro } from "./account-pro.ts";
import { parseFirestoreExport, ProfileSchema } from "./firestore-export.ts";
import { importInviteCodes } from "./invite-codes.ts";
import { pageFields } from "./page-fields.ts";
import { ownerOf, readListings } from "./page-owners.ts";
import { emptyReport, type PageImportReport } from "./report.ts";
import { planUsernames } from "./usernames.ts";

function reportLinks(report: PageImportReport, username: string, links: ReturnType<typeof pageFields>["links"]) {
  for (const [index, { fields, stored, address, unreadableTimes }] of links.entries()) {
    const link = index + 1;
    if (!LinkSizeSchema.safeParse(fields.size).success) {
      report.unofferedSizes.push({ username, link, size: fields.size });
    }
    for (const time of unreadableTimes) {
      const reason = `Link ${link}: unreadable time "${time}" left empty`;
      report.notices.push({ collection: "Profile", id: username, reason });
    }
    if (address.note === "changed") report.changedAddresses.push({ username, link, from: stored, to: address.url });
    if (address.note === "refused") report.refusedAddresses.push({ username, link, address: stored });
  }
}

function readOwnedPages(
  records: ReturnType<typeof parseFirestoreExport>["Profile"],
  listings: ReturnType<typeof readListings>,
  accounts: Map<string, string>,
  report: PageImportReport,
) {
  return Object.entries(records).flatMap(([username, stored]) => {
    const record = ProfileSchema.safeParse(stored);
    if (!record.success) {
      report.failures.push({ collection: "Profile", id: username, reason: "not a Page record" });
      return [];
    }
    const accountId = ownerOf(username, record.data.uid, listings.get(username), accounts, report);
    if (accountId === undefined) {
      report.failures.push({ collection: "Profile", id: username, reason: "no Account" });
      return [];
    }
    return [{ username, accountId, profile: record.data }];
  });
}

export async function importPages(db: Db, exportText: string, resolutionsText = "{}"): Promise<PageImportReport> {
  const { Profile, Pro, Roles, Codes, Referal } = parseFirestoreExport(exportText);
  const { targets, clashes, dropped } = planUsernames(Object.keys(Profile), resolutionsText);
  const report = emptyReport(Object.keys(Profile).length);
  report.clashes = clashes;
  report.dropped = dropped;
  const accounts = await readAccountNames(db);
  const listings = readListings(Roles);
  const owned = readOwnedPages(Profile, listings, accounts, report);
  for (const { username: source, accountId, profile } of owned) {
    const username = targets.get(source);
    if (username === undefined) continue;
    const { page, links } = pageFields(accountId, username, profile);
    const outcome = await importPage(db, page);
    if (outcome === "username-taken") {
      report.failures.push({ collection: "Profile", id: source, reason: "Username belongs to another Account" });
      continue;
    }
    report.pages[outcome] += 1;
    reportLinks(report, username, links);
  }
  await importAccountPro(db, owned, listings, accounts, Pro, report);
  await importInviteCodes(db, Codes, Referal, accounts, report);
  return report;
}
